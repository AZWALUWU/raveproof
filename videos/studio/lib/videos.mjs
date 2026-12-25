// Daily video pipeline: script -> voice -> HTML -> MP4 -> QC -> posting queue.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, statSync, readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import {
  STUDIO_DIR, REPO_DIR, STATE_DIR, WORK_DIR, OUTPUT_DIR, loadConfig, readJson, writeJson, slugify, truncate, words,
  dateKeyAt, dayNumber, log, run, isoAt,
} from './util.mjs'
import { askJson } from './ai.mjs'
import { withAutofix } from './fix.mjs'
import { buildShortHtml } from './short-template.mjs'
import { dailySlots, queueVideo } from './queue.mjs'
import { ensureResearch, hashtagsForPlatform, researchDigest } from './research.mjs'
import { stage, startJob, updateJob } from './progress.mjs'
import { guardrailPrompt, scanClaims, SOCIAL_HOOKS } from './guardrails.mjs'

const TOPICS_FILE = path.join(STUDIO_DIR, 'data', 'topics.json')
const REGISTRY_FILE = path.join(STATE_DIR, 'videos.json')
const TTS_PY = path.join(STUDIO_DIR, 'lib', 'tts.py')

export function loadStudioTopics() {
  return JSON.parse(readFileSync(TOPICS_FILE, 'utf8'))
}

export function estimateDuration(text) {
  return Math.max(2.2, words(text) / 2.5)
}

export function buildTimeline(scenes, ttsLines = []) {
  let cursor = 0
  const out = []
  scenes.forEach((scene, i) => {
    const tts = ttsLines[i]
    const hasVoice = tts && !tts.error && tts.duration > 0
    const voiceDur = hasVoice ? Number(tts.duration) : estimateDuration(scene.text)
    const lead = 0.35
    const tail = i === scenes.length - 1 ? 1.4 : 0.55
    const start = cursor
    const end = start + lead + voiceDur + tail
    out.push({
      start: round(start), end: round(end), voiceStart: round(start + lead), voiceDur: round(voiceDur),
      mp3: hasVoice ? tts.mp3 : null, estimated: !hasVoice,
    })
    cursor = end
  })
  return { duration: round(cursor), scenes: out }
}

const round = n => Math.round(n * 1000) / 1000

export function fallbackScript(cfg, account, dateKey, slot, research = null) {
  const topics = loadStudioTopics()
  const ideas = topics.ideas[account.id] || topics.ideas[cfg.accounts[0].id]
  const hooks = topics.hookVariants[account.id] || topics.hookVariants[cfg.accounts[0].id]
  const day = dayNumber(dateKey)
  const idea = ideas[((day % ideas.length) + slot) % ideas.length]
  const hook = hooks[(day + slot * 2) % hooks.length]
  const scenes = [hook, ...idea.body, idea.proof, idea.cta]
  const title = truncate(`${hook.word.replace(/[.!?]+$/g, '')}: ${idea.body[0].word.replace(/[.!?]+$/g, '')}`, 95)
  const fallbackTags = { youtube: [...idea.tags, 'shorts'], tiktok: idea.tags, instagram: idea.tags }
  const limits = { youtube: 5, tiktok: 5, instagram: 8 }
  const hashtagsByPlatform = {}
  for (const platform of Object.keys(limits)) {
    const researched = hashtagsForPlatform(research, account.id, platform)
    const source = researched.length >= 3 ? researched : fallbackTags[platform]
    let list = [...new Set(source)].filter(Boolean)
    if (platform === 'youtube') list = [...list.filter(t => t !== 'shorts').slice(0, limits.youtube - 1), 'shorts']
    else list = list.slice(0, limits[platform])
    hashtagsByPlatform[platform] = list
  }
  const tags = [...new Set([...idea.tags, ...hashtagsByPlatform.instagram])].slice(0, 8)
  const baseCaption = `${hook.text} ${idea.caption}`
  const pickHook = (platform, extra = 0) => {
    const arr = SOCIAL_HOOKS[platform] || []
    return arr.length ? arr[(day + slot * 2 + extra) % arr.length] : ''
  }
  const captionsByPlatform = {
    youtube: truncate(baseCaption, 240),
    tiktok: truncate(`${pickHook('tiktok', 1)} ${idea.caption}`, 145),
    instagram: `${pickHook('instagram', 2)}\n\n${idea.caption}\n\nSave this and send it to a founder who needs it.`,
  }
  const related = (research?.keywordResearch?.relatedKeywords || []).map(k => k.term).filter(t => t.toLowerCase() !== research?.topic?.keyword?.toLowerCase()).slice(0, 3)
  const description = [
    baseCaption,
    ...scenes.slice(1).map(s => `${s.word} ${s.text}`),
    related.length ? `Related searches: ${related.join(', ')}` : '',
    `Try Raveproof free: ${cfg.siteBaseUrl}`,
    hashtagsByPlatform.youtube.map(t => '#' + t).join(' '),
  ].filter(Boolean).join('\n\n')
  return {
    slug: idea.slug, title, kicker: idea.kicker, accountName: account.name,
    scenes, caption: baseCaption, captionsByPlatform, hashtagsByPlatform,
    tags, hashtags: hashtagsByPlatform.youtube, description, source: 'fallback',
    researchDate: research?.date || null,
  }
}

export function validateScript(script) {
  const errors = []
  if (!script || typeof script !== 'object') return ['script is not an object']
  if (!script.title || script.title.length > 95) errors.push('title missing or > 95 chars')
  if (!Array.isArray(script.scenes) || script.scenes.length < 5 || script.scenes.length > 7) errors.push('scenes must be 5-7 items')
  else for (const [i, s] of script.scenes.entries()) {
    if (!s?.word || String(s.word).length > 40) errors.push(`scene ${i + 1} word invalid`)
    if (!s?.text || String(s.text).length > 140) errors.push(`scene ${i + 1} text invalid`)
  }
  if (!script.caption || script.caption.length < 15 || script.caption.length > 240) errors.push('caption length invalid')
  if (!Array.isArray(script.tags) || script.tags.length < 3 || script.tags.length > 8) errors.push('tags need 3-8 items')
  const claimText = [script.title, script.caption, ...(script.captionsByPlatform ? Object.values(script.captionsByPlatform) : []), ...(script.scenes || []).flatMap(s => [s?.word, s?.text])].filter(Boolean).join('\n')
  const claimHits = scanClaims(claimText)
  if (claimHits.length) errors.push('banned claim: ' + claimHits.slice(0, 3).map(h => h.rule).join(', '))
  return errors
}

function aiPrompt(cfg, account, dateKey, slot, research = null) {
  const topics = loadStudioTopics()
  const used = (topics.ideas[account.id] || []).map(i => i.slug)
  return [
    'Write one short vertical video script for Raveproof (testimonial SaaS). Return ONLY JSON, no markdown fence.',
    'JSON keys: title (<=90 chars), kicker (2-3 word uppercase label), slug (kebab-case), scenes (array of exactly 6 {word,text}), caption (one sentence 15-240 chars), tags (array of 4-6 lowercase tags), captionsByPlatform ({youtube,tiktok,instagram} strings), hashtagsByPlatform ({youtube,tiktok,instagram} arrays of 3-8 lowercase tags without #).',
    `Account: ${account.name}. Angle: ${account.angle}`,
    'scenes[0] is a punchy hook (word <= 28 chars, text <= 90 chars). scenes[1..3] are three practical tips (word <= 28 chars, text <= 100 chars). scenes[4] is one proof line. scenes[5] is a call to action mentioning raveproof.app-test2.workers.dev.',
    `Avoid repeating these already-used idea slugs where possible: ${used.join(', ')}. Day ${dateKey}, slot ${slot + 1}.`,
    research ? `\nDEEP RESEARCH DOSSIER (must inform the hook, caption, platform variants and hashtags; never copy competitor titles verbatim or invent facts beyond it):\n${researchDigest(research, account.id)}\n` : '',
    'Follow the researched caption formulas per platform: TikTok caption is a 3-7 word hook + one takeaway under 150 chars; Instagram caption adds a save/share CTA; YouTube description starts with the keyword promise. Use researched hashtags: 3-5 on TikTok/YouTube (include #shorts on YouTube), 5-8 on Instagram. Do not invent hashtag volume claims and do not use banned/generic tags (fyp, viral, follow, like, subscribe).',
    `Style references for hooks (adapt, do not copy verbatim): ${JSON.stringify(SOCIAL_HOOKS)}`,
    guardrailPrompt(),
  ].filter(Boolean).join('\n')
}

function normalizeTagList(list, fallback, max) {
  const tags = (Array.isArray(list) ? list : []).map(t => slugify(String(t).replace(/^#/, ''))).filter(Boolean)
  const unique = [...new Set(tags)]
  return unique.length >= 3 ? unique.slice(0, max) : fallback
}

export async function generateScript({ cfg, account, dateKey, slot, research = null }) {
  const fallback = fallbackScript(cfg, account, dateKey, slot, research)
  const data = await askJson(aiPrompt(cfg, account, dateKey, slot, research), { cfg, agent: cfg.ai?.videoAgent || undefined })
  if (data) {
    const hashtagsByPlatform = {
      youtube: normalizeTagList(data.hashtagsByPlatform?.youtube, fallback.hashtagsByPlatform.youtube, 5),
      tiktok: normalizeTagList(data.hashtagsByPlatform?.tiktok, fallback.hashtagsByPlatform.tiktok, 5),
      instagram: normalizeTagList(data.hashtagsByPlatform?.instagram, fallback.hashtagsByPlatform.instagram, 8),
    }
    if (!hashtagsByPlatform.youtube.includes('shorts')) {
      hashtagsByPlatform.youtube = [...hashtagsByPlatform.youtube.filter(t => t !== 'shorts').slice(0, 4), 'shorts']
    }
    const captionsByPlatform = {}
    for (const p of ['youtube', 'tiktok', 'instagram']) {
      const text = String(data.captionsByPlatform?.[p] || '').trim()
      captionsByPlatform[p] = text.length >= 12 && text.length <= (p === 'instagram' ? 2200 : 240) ? text : fallback.captionsByPlatform[p]
    }
    const script = {
      slug: slugify(data.slug || data.title || 'short'),
      title: String(data.title || '').trim(), kicker: String(data.kicker || 'QUICK TIP').trim().toUpperCase().slice(0, 28),
      accountName: account.name,
      scenes: Array.isArray(data.scenes) ? data.scenes.map(s => ({ word: String(s?.word || '').trim(), text: String(s?.text || '').trim() })) : [],
      caption: String(data.caption || '').trim(),
      captionsByPlatform, hashtagsByPlatform,
      tags: Array.isArray(data.tags) ? [...new Set(data.tags.map(t => slugify(t)).filter(Boolean))].slice(0, 8) : [],
      source: 'ai', researchDate: research?.date || null,
    }
    if (script.tags.length < 3) script.tags = fallback.tags
    script.hashtags = hashtagsByPlatform.youtube
    script.description = [
      captionsByPlatform.youtube,
      ...script.scenes.map(s => `${s.word} ${s.text}`),
      ...(fallback.description.includes('Related searches:') ? [fallback.description.split('\n\n').find(x => x.startsWith('Related searches:'))] : []),
      `Try Raveproof free: ${cfg.siteBaseUrl}`,
      hashtagsByPlatform.youtube.map(t => '#' + t).join(' '),
    ].filter(Boolean).join('\n\n')
    const errors = validateScript(script)
    if (!errors.length) return script
    log('video.aiRejected', { dateKey, account: account.id, slot, errors })
  }
  return fallback
}

export function videoId(dateKey, accountId, slot) {
  return `${dateKey}-${accountId}-s${slot + 1}`
}

async function synthesizeVoice({ script, workDir, timeoutMs }) {
  const lines = script.scenes.map((s, i) => ({ id: `s${i + 1}`, text: s.text }))
  const input = path.join(workDir, 'tts-input.json')
  writeFileSync(input, JSON.stringify({ voice: 'en-US-AvaNeural', rate: '+4%', lines }))
  const res = await run('python', [TTS_PY, input, workDir], { timeoutMs: timeoutMs ?? 120000, quiet: true })
  const ttsFile = path.join(workDir, 'tts.json')
  if (!existsSync(ttsFile)) {
    log('tts.failed', { code: res.code, tail: (res.stderr || '').slice(-300) })
    return []
  }
  try {
    const data = JSON.parse(readFileSync(ttsFile, 'utf8'))
    const ok = (data.lines || []).filter(l => !l.error && existsSync(l.mp3 || '')).length
    log('tts.done', { lines: (data.lines || []).length, ok })
    return data.lines || []
  } catch (err) {
    log('tts.parseFailed', { error: String(err.message || err) })
    return []
  }
}

function mixVoice({ timeline, rawMp4, finalMp4, workDir }) {
  const voiced = timeline.scenes.map((s, i) => ({ ...s, index: i })).filter(s => s.mp3 && existsSync(s.mp3))
  if (!voiced.length) {
    copyFileSync(rawMp4, finalMp4)
    return { voiced: 0 }
  }
  const voiceWav = path.join(workDir, 'voice.wav')
  const args = ['-v', 'error', '-y']
  voiced.forEach(s => args.push('-i', s.mp3))
  const parts = voiced.map((s, j) => `[${j}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,adelay=${Math.round(s.voiceStart * 1000)}|${Math.round(s.voiceStart * 1000)},volume=1.0[a${j}]`)
  const fc = `${parts.join(';')};${voiced.map((_, j) => `[a${j}]`).join('')}amix=inputs=${voiced.length}:normalize=0:dropout_transition=0,loudnorm=I=-17:TP=-1.5:LRA=9,aresample=48000[v]`
  args.push('-filter_complex', fc, '-map', '[v]', '-ac', '2', '-ar', '48000', voiceWav)
  const r1 = requireSync('ffmpeg', args)
  if (r1.code !== 0) throw new Error('ffmpeg voice build failed: ' + (r1.stderr || '').slice(-500))
  const r2 = requireSync('ffmpeg', [
    '-v', 'error', '-y', '-i', rawMp4, '-i', voiceWav,
    '-filter_complex', '[0:a]volume=0.22[bg];[1:a]volume=1.0[vo];[bg][vo]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.82:level=false[a]',
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', finalMp4,
  ])
  if (r2.code !== 0) throw new Error('ffmpeg voice mix failed: ' + (r2.stderr || '').slice(-500))
  return { voiced: voiced.length }
}

function requireSync(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true, ...opts })
  return { code: r.status ?? -1, stdout: r.stdout || '', stderr: r.stderr || '' }
}

function probeVideo(file, cfg) {
  const r = requireSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file])
  if (r.code !== 0) throw new Error('ffprobe failed: ' + (r.stderr || '').slice(-300))
  const info = JSON.parse(r.stdout)
  const v = (info.streams || []).find(s => s.codec_type === 'video')
  const a = (info.streams || []).find(s => s.codec_type === 'audio')
  const duration = Number(info.format?.duration || 0)
  const errors = []
  if (!v) errors.push('no video stream')
  else if (Number(v.width) !== 1080 || Number(v.height) !== 1920) errors.push(`video is ${v.width}x${v.height}, expected 1080x1920`)
  if (!a) errors.push('no audio stream')
  if (!(duration >= cfg.render.minDuration && duration <= cfg.render.maxDuration)) errors.push(`duration ${duration.toFixed(2)}s outside ${cfg.render.minDuration}-${cfg.render.maxDuration}s`)
  if ((statSync(file).size || 0) < 50_000) errors.push('file too small')
  if (errors.length) throw new Error('video QC failed: ' + errors.join('; '))
  return { duration: round(duration), width: Number(v.width), height: Number(v.height), audio: !!a, bytes: statSync(file).size }
}

function findChrome(cfg) {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH
  if (cfg.render?.chromePath) return cfg.render.chromePath
  if (process.platform !== 'win32') return undefined
  const root = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright')
  try {
    for (const dir of readdirSync(root).filter(n => /^chromium-\d+$/.test(n)).sort().reverse()) {
      for (const sub of ['chrome-win64', 'chrome-win']) {
        const exe = path.join(root, dir, sub, 'chrome.exe')
        if (existsSync(exe)) return exe
      }
    }
  } catch {}
  return undefined
}

export async function produceVideo({ cfg, account, dateKey, slot, script, id }) {
  const workDir = path.join(WORK_DIR, id)
  const outDir = path.join(OUTPUT_DIR, dateKey)
  mkdirSync(workDir, { recursive: true })
  mkdirSync(outDir, { recursive: true })
  writeFileSync(path.join(workDir, 'script.json'), JSON.stringify(script, null, 2))

  updateJob(id, { percent: 8, detail: 'voiceover: sintesis TTS per baris' })
  const ttsLines = await synthesizeVoice({ script, workDir, timeoutMs: cfg.ai?.ttsTimeoutMs })
  const timeline = buildTimeline(script.scenes, ttsLines)
  writeFileSync(path.join(workDir, 'timeline.json'), JSON.stringify(timeline, null, 2))
  const voicedCount = timeline.scenes.filter(s => !s.estimated).length
  updateJob(id, { percent: 24, detail: `voiceover ${voicedCount}/${timeline.scenes.length} baris · total ${timeline.duration}s` })

  const htmlPath = path.join(workDir, 'index.html')
  writeFileSync(htmlPath, buildShortHtml({ script, timeline, accent: account.accent || '#FF3D6E', handle: account.handle || '' }))
  updateJob(id, { percent: 30, detail: 'halaman 1080x1920 siap · mulai render frame' })

  const rawMp4 = path.join(workDir, 'raw.mp4')
  const finalMp4 = path.join(outDir, `${id}.mp4`)
  const render = cfg.render || {}
  const chrome = findChrome(cfg)
  let lastFrame = -1
  const onStdout = chunk => {
    const re = /(\d+)\/(\d+)\s+frames/g
    let m, last = null
    while ((m = re.exec(chunk))) last = m
    if (!last) return
    const done = Number(last[1]), total = Math.max(1, Number(last[2]))
    if (done === lastFrame) return
    lastFrame = done
    const ratio = Math.min(1, done / total)
    updateJob(id, { percent: 32 + Math.round(ratio * 48), detail: `render frame ${done}/${total} (${Math.round(ratio * 100)}%)` })
  }
  const renderEnv = { ...process.env, ...(chrome ? { CHROME_PATH: chrome } : {}) }
  const renderOnce = renderWorkers => {
    lastFrame = -1
    return run(process.execPath, [
      path.join(REPO_DIR, 'videos', 'tools', 'render-dom.mjs'), htmlPath, rawMp4,
      String(render.fps || 30), String(render.subframes || 2), String(renderWorkers),
    ], { cwd: REPO_DIR, timeoutMs: render.timeoutMs || 15 * 60 * 1000, quiet: true, onStdout, env: renderEnv })
  }
  const firstWorkers = Math.max(1, Number(render.workers) || 4)
  let r = await renderOnce(firstWorkers)
  if (r.code !== 0) {
    // Parallel ffmpeg encoders occasionally fail with x264 generic errors; retry deterministically with one worker before invoking the AI fixer.
    updateJob(id, { percent: 32, detail: `render gagal (workers=${firstWorkers}) · retry aman workers=1` })
    log('video.renderFallback', { id, workers: firstWorkers, error: (r.stderr || r.stdout || '').split('\n').find(l => l.includes('Error'))?.slice(0, 160) || '' })
    r = await renderOnce(1)
  }
  if (r.code !== 0) throw new Error(`render-dom failed (code ${r.code}${r.timedOut ? ', timeout' : ''}): ${(r.stderr || r.stdout || '').slice(-900)}`)
  if (!existsSync(rawMp4)) throw new Error('render-dom finished without producing raw.mp4')
  updateJob(id, { percent: 84, detail: 'render selesai · mixing voiceover + musik' })

  const mixed = mixVoice({ timeline, rawMp4, finalMp4, workDir })
  updateJob(id, { percent: 93, detail: `audio mix (${mixed.voiced} scene bersuara) · QC video` })
  const probe = probeVideo(finalMp4, cfg)
  const relVideo = path.relative(REPO_DIR, finalMp4).split(path.sep).join('/')
  updateJob(id, { percent: 100, status: 'done', detail: `selesai: ${probe.duration}s · ${probe.width}x${probe.height} · ${(probe.bytes / 1048576).toFixed(1)} MB` })

  return {
    id, date: dateKey, accountId: account.id, accountName: account.name, slot: slot + 1,
    title: script.title, kicker: script.kicker, slug: script.slug,
    description: script.description, caption: script.caption,
    captionsByPlatform: script.captionsByPlatform || null,
    hashtags: script.hashtags || script.tags, hashtagsByPlatform: script.hashtagsByPlatform || null,
    tags: script.tags, scenes: script.scenes, scriptSource: script.source,
    researchDate: script.researchDate || null,
    duration: probe.duration, width: probe.width, height: probe.height, bytes: probe.bytes,
    voicedScenes: mixed.voiced, videoPath: relVideo,
    createdAt: new Date().toISOString(), status: 'ready',
  }
}

export async function ensureDailyVideos({ dateKey: dk, cfg = loadConfig(), force = false, onlyAccount = null, limit = 0 } = {}) {
  const dateKey = dk || dateKeyAt(new Date(), cfg.timezone)
  const registry = readJson(REGISTRY_FILE, { videos: {} })
  const research = cfg.research?.enabled ? await ensureResearch({ dateKey, cfg }) : null
  const slots = dailySlots(cfg, dateKey).filter(s => !onlyAccount || s.accountId === onlyAccount)
  const summary = { date: dateKey, research: research?.status || 'off', rendered: [], skipped: [], failed: [] }
  const limitN = limit && limit > 0 ? Math.min(limit, slots.length) : 0
  const total = limitN || slots.length
  stage('videos', { status: 'running', percent: 0, detail: `0/${total} video selesai` })
  let count = 0, completed = 0
  for (const slotInfo of slots) {
    if (limitN && count >= limitN) break
    const jobIndex = completed
    count++
    const account = cfg.accounts.find(a => a.id === slotInfo.accountId)
    const id = videoId(dateKey, account.id, slotInfo.slot)
    stage('videos', { percent: Math.round((completed / Math.max(1, total)) * 100), detail: `${completed}/${total} video · mulai ${account.name} slot ${slotInfo.slot + 1}` })
    startJob({ id, type: 'video', label: `${account.name} · slot ${slotInfo.slot + 1}`, stageId: 'videos', jobIndex, jobTotal: total })
    const existing = registry.videos[id]
    if (existing?.status === 'ready' && !force && existsSync(path.resolve(REPO_DIR, existing.videoPath))) {
      queueVideo(existing, slotInfo, cfg)
      updateJob(id, { label: `${account.name} · ${existing.title}`, percent: 100, status: 'done', detail: `sudah ada: ${existing.duration}s · ${existing.videoPath}` })
      summary.skipped.push(id)
      completed++
      stage('videos', { percent: Math.round((completed / Math.max(1, total)) * 100), detail: `${completed}/${total} video selesai (${summary.skipped.length} dilewati)` })
      continue
    }
    log('video.start', { id, account: account.id, slot: slotInfo.slot + 1 })
    updateJob(id, { percent: 2, detail: 'generate script (riset + bank topik)' })
    const script = await generateScript({ cfg, account, dateKey, slot: slotInfo.slot, research })
    updateJob(id, { label: `${account.name} · ${script.title}`, percent: 6, detail: `script siap (${script.source}) · produksi dimulai` })
    try {
      const video = await withAutofix(`video-${id}`, () => produceVideo({ cfg, account, dateKey, slot: slotInfo.slot, script, id }), {
        attempts: cfg.ai?.maxFixAttempts || 2,
        cfg,
        context: `video ${id}, script source=${script.source}, output ${path.join(OUTPUT_DIR, dateKey, id + '.mp4')}`,
        onRetry: (err, attemptNo) => updateJob(id, { status: 'running', percent: 4, detail: `retry ${attemptNo + 1}: ${String(err?.message || err).split('\n')[0].slice(0, 80)}` }),
      })
      registry.videos[id] = video
      writeJson(REGISTRY_FILE, registry)
      queueVideo(video, slotInfo, cfg)
      summary.rendered.push(id)
      completed++
      stage('videos', { percent: Math.round((completed / Math.max(1, total)) * 100), detail: `${completed}/${total} video selesai · terakhir ${video.duration}s` })
      log('video.ready', { id, duration: video.duration, voicedScenes: video.voicedScenes, source: video.scriptSource, videoPath: video.videoPath })
    } catch (err) {
      const msg = String(err?.message || err).split('\n')[0].slice(0, 300)
      summary.failed.push({ id, error: msg })
      updateJob(id, { status: 'failed', detail: msg })
      completed++
      stage('videos', { percent: Math.round((completed / Math.max(1, total)) * 100), detail: `${completed}/${total} diproses · ${summary.failed.length} gagal` })
      log('video.failed', { id, error: msg })
    }
  }
  stage('videos', { percent: 100, detail: `${completed}/${total} diproses · ${summary.rendered.length} dirender · ${summary.skipped.length} dilewati · ${summary.failed.length} gagal` })
  return summary
}
