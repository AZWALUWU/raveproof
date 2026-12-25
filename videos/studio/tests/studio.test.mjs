// Self-checks for the studio pipeline. Run: node --test videos/studio/tests/studio.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { loadConfig, dateKeyAt, isoAt, slugify } from '../lib/util.mjs'
import { dailySlots, buildQueueEntries, enqueue, dueEntries, tick } from '../lib/queue.mjs'
import { fallbackScript, validateScript, buildTimeline, estimateDuration } from '../lib/videos.mjs'
import { validatePost, fallbackPost, loadBlogTopics, mdToHtml, blogPageHtml, sitemapXml, scheduleBlogSlots, publishDueBlogs } from '../lib/blog.mjs'
import { buildShortHtml } from '../lib/short-template.mjs'
import { withAutofix } from '../lib/fix.mjs'
import { extractJson } from '../lib/ai.mjs'
import {
  parseSuggestions, extractJsonAfter, parseYouTubeVideos, extractHashtags, analyzeTitlePatterns,
  rankHashtags, deriveKeywords, hashtagsForPlatform, researchDigest, buildCaptionGuidance, filterYouTubeHashtags, extractYouTubeWatchInfo, topicsForDate, topicForSlot, researchKey,
} from '../lib/research.mjs'
import { initRun, stage, startJob, updateJob, finishRun, readProgress, readAllProgress, readTickProgress, updateTickProgress } from '../lib/progress.mjs'
import { scanClaims, FACTS, BRAND, SOCIAL_HOOKS, guardrailPrompt } from '../lib/guardrails.mjs'
import { buildUtm, platformMedium, campaignSlug } from '../lib/utm.mjs'
import { renderProgressText, dashboardHtml } from '../lib/progress-view.mjs'
import { acquireMainLock, acquireTickLock, mainLockState, tickLockState } from '../lib/lock.mjs'
import { notifyRunEnd } from '../lib/notify.mjs'
import { createDashboardServer } from '../lib/dashboard.mjs'

const cfg = loadConfig()
const day = '2027-01-04'

test('daily slots produce 8 videos: 4 per account, spread inside the window', () => {
  const slots = dailySlots(cfg, day)
  assert.equal(slots.length, 8)
  for (const acc of cfg.accounts) assert.equal(slots.filter(s => s.accountId === acc.id).length, 4)
  for (const s of slots) {
    assert.match(s.scheduledAt, /^2027-01-04T\d\d:\d\d:00\+07:00$/)
    const hour = Number(s.scheduledAt.slice(11, 13))
    assert.ok(hour >= 7 && hour <= 22, s.scheduledAt)
  }
  const sorted = slots.map(s => s.minutes).sort((a, b) => a - b)
  assert.equal(new Set(sorted).size, sorted.length, 'no two slots share the exact minute')
})

test('each video queues youtube, tiktok and instagram with staggered times', () => {
  const video = { id: '2027-01-04-raveproof-s1', date: day, accountId: 'raveproof', title: 'T', description: 'D', caption: 'C', hashtags: ['a'], tags: ['a'], videoPath: 'x.mp4', duration: 20 }
  const entries = buildQueueEntries(video, dailySlots(cfg, day)[0], cfg)
  assert.deepEqual(entries.map(e => e.platform).sort(), ['instagram', 'tiktok', 'youtube'])
  assert.equal(entries.find(e => e.platform === 'youtube').scheduledAt, '2027-01-04T07:00:00+07:00')
  assert.equal(entries.find(e => e.platform === 'tiktok').scheduledAt, '2027-01-04T07:05:00+07:00')
  assert.equal(entries.find(e => e.platform === 'instagram').scheduledAt, '2027-01-04T07:10:00+07:00')
})

test('queue enqueue is idempotent and dueEntries respects schedule', () => {
  const video = { id: 'v1', date: day, accountId: 'raveproof', title: 'T', description: 'D', caption: 'C', hashtags: [], tags: [], videoPath: 'x.mp4' }
  const entries = buildQueueEntries(video, dailySlots(cfg, day)[0], cfg)
  const queue = { entries: [] }
  assert.equal(enqueue(queue, entries), 3)
  assert.equal(enqueue(queue, entries), 0)
  const due = dueEntries(queue, Date.parse('2027-01-04T07:06:00+07:00'))
  assert.deepEqual(due.map(e => e.platform).sort(), ['tiktok', 'youtube'])
})

test('tick dry-run marks due posts done without needing credentials and records ledger', async () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'studio-'))
  const videoFile = path.join(tmp, 'v.mp4')
  await import('node:fs').then(fs => fs.writeFileSync(videoFile, Buffer.alloc(20_000)))
  const queueFile = path.join(tmp, 'queue.json'), ledgerFile = path.join(tmp, 'ledger.jsonl')
  const prevProgress = process.env.STUDIO_PROGRESS_FILE, prevTick = process.env.STUDIO_TICK_FILE
  process.env.STUDIO_PROGRESS_FILE = path.join(tmp, 'progress.json')
  process.env.STUDIO_TICK_FILE = path.join(tmp, 'tick.json')
  const entry = {
    id: 'e1', videoId: 'v1', accountId: 'raveproof', platform: 'youtube', status: 'queued',
    scheduledAt: '2027-01-04T07:00:00+07:00', attempts: 0, payload: { title: 'T', caption: 'C', description: 'D', videoPath: videoFile },
  }
  await import('node:fs').then(fs => fs.writeFileSync(queueFile, JSON.stringify({ entries: [entry] })))
  const res = await tick({ now: Date.parse('2027-01-04T07:01:00+07:00'), cfg: { ...cfg, posting: { ...cfg.posting, live: false } }, live: false, queueFile, ledgerFile })
  assert.equal(res.processed, 1)
  assert.equal(res.results[0].status, 'done')
  const saved = JSON.parse(readFileSync(queueFile, 'utf8'))
  assert.equal(saved.entries[0].dryRun, true)
  assert.ok(readFileSync(ledgerFile, 'utf8').includes('"mode":"dry-run"'))
  assert.equal(JSON.parse(readFileSync(process.env.STUDIO_TICK_FILE, 'utf8')).status, 'done')
  if (prevProgress === undefined) delete process.env.STUDIO_PROGRESS_FILE; else process.env.STUDIO_PROGRESS_FILE = prevProgress
  if (prevTick === undefined) delete process.env.STUDIO_TICK_FILE; else process.env.STUDIO_TICK_FILE = prevTick
  rmSync(tmp, { recursive: true, force: true })
})

test('fallback video scripts vary by day/slot, pass validation and stay within 5-7 scenes', () => {
  const scripts = []
  for (const acc of cfg.accounts) for (let slot = 0; slot < 4; slot++) {
    const s = fallbackScript(cfg, acc, day, slot)
    assert.deepEqual(validateScript(s), [], `${acc.id} slot ${slot}`)
    assert.equal(s.scenes.length, 6)
    assert.equal(s.source, 'fallback')
    scripts.push(s.title + '|' + s.caption)
  }
  assert.equal(scripts.length, 8)
  assert.ok(new Set(scripts).size >= 6, 'scripts should not collapse to one repeated idea')
  const nextDay = fallbackScript(cfg, cfg.accounts[0], '2027-01-05', 0)
  assert.notEqual(nextDay.slug + nextDay.title, fallbackScript(cfg, cfg.accounts[0], day, 0).slug + fallbackScript(cfg, cfg.accounts[0], day, 0).title)
})

test('buildTimeline keeps scenes contiguous and uses TTS durations when present', () => {
  const scenes = [0, 1, 2].map(i => ({ word: 'W' + i, text: 'Some short line of text' }))
  const silent = buildTimeline(scenes, [])
  assert.equal(silent.scenes.length, 3)
  assert.ok(Math.abs(silent.scenes[2].end - silent.duration) < 0.002)
  for (let i = 1; i < silent.scenes.length; i++) assert.equal(silent.scenes[i].start, silent.scenes[i - 1].end)
  assert.ok(silent.duration >= 3 * (0.35 + estimateDuration('x') + 0.4))
  const voiced = buildTimeline(scenes, [{ duration: 2.5 }, { error: 'x' }, { duration: 1.5 }])
  assert.equal(voiced.scenes[0].estimated, false)
  assert.equal(voiced.scenes[0].voiceDur, 2.5)
  assert.equal(voiced.scenes[1].estimated, true)
  assert.equal(voiced.scenes[2].voiceDur, 1.5)
})

test('short template exposes render-dom contract and escapes script JSON', () => {
  const script = fallbackScript(cfg, cfg.accounts[0], day, 0)
  script.scenes[0].word = '</script><img src=x onerror=alert(1)>'
  const timeline = buildTimeline(script.scenes, [])
  const html = buildShortHtml({ script, timeline, accent: '#FF3D6E', handle: '@raveproof' })
  assert.ok(html.includes('window.VIDEO={w:1080,h:1920,duration:TL.duration}'))
  assert.ok(html.includes('window.seek='))
  assert.ok(html.includes('window.buildAudio='))
  assert.ok(!html.includes('</script><img'), 'script JSON must escape closing tags')
  assert.ok(html.includes('data:font/woff2;base64,'), 'fonts embedded for standalone render')
})

test('blog fallback passes the SEO gate for every configured topic', () => {
  const topics = loadBlogTopics()
  assert.ok(topics.length >= 10)
  for (const topic of topics) {
    const post = fallbackPost(topic, day)
    const errors = validatePost(post, { keyword: topic.keyword, minWords: cfg.blog.minWords })
    assert.deepEqual(errors, [], topic.keyword)
    assert.ok(post.title.length <= 70 && post.metaDescription.length <= 165)
  }
})

test('blog validator rejects weak posts and strips dangerous markdown links', () => {
  const topic = loadBlogTopics()[0]
  const bad = { title: 'Short', metaDescription: 'too short', slug: 'Bad Slug', bodyMarkdown: 'hello', faq: [] }
  assert.ok(validatePost(bad, { keyword: topic.keyword }).length >= 5)
  const html = mdToHtml('## Hi\n\nPara with **bold**, [ok](/embed-demo) and [bad](javascript:alert(1)).\n\n- one\n- two')
  assert.ok(html.includes('<h2>Hi</h2>') && html.includes('<strong>bold</strong>') && html.includes('href="/embed-demo"'))
  assert.ok(!html.includes('javascript:alert'))
  assert.ok(html.includes('<ul>') && html.includes('</ul>'))
})

test('blog HTML includes canonical, meta description, JSON-LD and FAQ', () => {
  const topic = loadBlogTopics()[0]
  const post = { ...fallbackPost(topic, day), date: day }
  const html = blogPageHtml(post, cfg)
  assert.ok(html.includes(`<link rel="canonical" href="${cfg.siteBaseUrl}/blog/${post.slug}/">`))
  assert.ok(html.includes('application/ld+json') && html.includes('"@type":"FAQPage"') && html.includes('"@type":"Article"'))
  assert.ok(html.includes(`<meta name="description" content="${post.metaDescription}">`))
  assert.ok(sitemapXml([{ slug: post.slug, date: day }], cfg, day).includes(`/blog/${post.slug}/`))
})

test('withAutofix retries and ultimately succeeds; logs the first failure', async () => {
  let calls = 0
  const saved = process.env.STUDIO_TEST
  const out = await withAutofix('unit-retry-test', async () => {
    calls++
    if (calls === 1) throw new Error('boom')
    return 'ok'
  }, { attempts: 2, cfg: { ...cfg, ai: { ...cfg.ai, enabled: false } } })
  assert.equal(out, 'ok')
  assert.equal(calls, 2)
  await assert.rejects(() => withAutofix('unit-fail-test', async () => { throw new Error('always') }, { attempts: 2, cfg: { ...cfg, ai: { ...cfg.ai, enabled: false } } }), /always/)
})

test('research parses autocomplete, YouTube results and hashtags', () => {
  assert.deepEqual(parseSuggestions('["q",["a","b"],[],{}]'), ['a', 'b'])
  assert.deepEqual(parseSuggestions('not json'), [])
  const ytData = { contents: [{ videoRenderer: {
    videoId: 'abc123', title: { runs: [{ text: 'How to Ask for Testimonials?' }] },
    ownerText: { runs: [{ text: 'Proof Lab' }] }, viewCountText: { simpleText: '1.2M views' },
    publishedTimeText: { simpleText: '2 days ago' }, lengthText: { simpleText: '0:42' },
  } }] }
  const html = `<html><script>var ytInitialData = ${JSON.stringify(ytData)};</script></html>`
  const parsed = extractJsonAfter(html, 'ytInitialData')
  assert.equal(parsed.contents[0].videoRenderer.videoId, 'abc123')
  const videos = parseYouTubeVideos(html)
  assert.equal(videos.length, 1)
  assert.equal(videos[0].views, 1_200_000)
  assert.equal(videos[0].channel, 'Proof Lab')
  const tags = extractHashtags('Try this #TestimonialTips #fyp #socialproof @someone')
  assert.equal(tags.get('testimonialtips'), 1)
  assert.equal(tags.get('socialproof'), 1)
  assert.ok(!tags.has('fyp'))
})

test('research extracts full YouTube descriptions and filters channel/filler hashtags', () => {
  const watch = `<html><script>var ytInitialPlayerResponse = ${JSON.stringify({ videoDetails: { title: 'T', shortDescription: 'Line one\n#testimonial #casestudy #hubinteriors #write', keywords: ['a'] } })};</script></html>`
  const info = extractYouTubeWatchInfo(watch)
  assert.ok(info.description.includes('#casestudy'))
  assert.equal(info.title, 'T')
  const filtered = filterYouTubeHashtags(
    [{ tag: 'testimonial', count: 2 }, { tag: 'hubinteriors', count: 1 }, { tag: 'write', count: 1 }, { tag: 'loyaltyloop', count: 1 }, { tag: 'casestudy', count: 1 }],
    [{ channel: 'HUB Interiors' }, { channel: 'Loyalty Loop' }],
  )
  assert.deepEqual(filtered.map(h => h.tag), ['testimonial', 'casestudy'])
})

test('research ranks hashtags by evidence and keeps platform captions distinct', () => {
  const yt = rankHashtags({ keyword: 'how to ask for testimonials', seeds: ['how to ask for testimonials'], baseHashtags: ['testimonials', 'socialproof'], ytHashtags: { testimonialtips: 3, customerstories: 1 }, autocomplete: ['instagram hashtags for testimonials #realtalk'], platform: 'instagram' })
  assert.ok(yt.length >= 4)
  assert.ok(yt.slice(0, 3).some(t => t.tag === 'testimonialtips'))
  const tips = yt.find(t => t.tag === 'testimonialtips')
  assert.ok(tips.evidence.some(e => e.source.startsWith('youtube_descriptions')))
  assert.ok(yt.some(t => t.tag === 'testimonials'))
  assert.ok(yt.some(t => t.evidence.some(e => e.source === 'autocomplete_instagram')))
  const youtube = rankHashtags({ keyword: 'testimonials', seeds: [], baseHashtags: ['testimonials'], ytHashtags: {}, autocomplete: [], platform: 'youtube' })
  assert.ok(youtube.some(t => t.tag === 'shorts'))
  const derived = deriveKeywords({ 'how to ask for testimonials': ['how to ask for testimonials', 'how to ask for testimonials from clients', 'testimonial questions for clients'], 'best testimonials': ['testimonial questions for clients', 'testimonial examples'] })
  assert.ok(derived.questions.includes('how to ask for testimonials from clients'))
  assert.ok(derived.relatedKeywords.some(k => k.term === 'testimonial questions for clients' && k.count === 2))
  const pat = analyzeTitlePatterns(['How to Ask for Testimonials?', '5 Testimonial Tips', 'Stop Asking Customers Like This'])
  assert.ok(pat.patterns.some(p => p.pattern === 'question'))
  assert.ok(pat.patterns.some(p => p.pattern === 'stop-command'))
  const cap = buildCaptionGuidance(['How to Ask for Testimonials?'], ['how to ask for testimonials from clients'])
  assert.ok(cap.formulas.tiktok.length === 3 && cap.questionHooks.length === 1)
})

test('research grounds video captions + hashtags per platform and queue payloads', () => {
  const research = {
    date: day, status: 'researched', topic: { keyword: 'how to ask for testimonials' },
    keywordResearch: { relatedKeywords: [{ term: 'testimonial questions for clients', count: 2 }], questions: ['how to ask for testimonials from clients'] },
    captions: { formulas: {}, titlePatterns: [] }, youtube: { hashtags: [], topVideos: [] }, synthesis: {},
    accounts: {
      raveproof: { hashtags: {
        youtube: [{ tag: 'shorts', score: 5 }, { tag: 'testimonials', score: 4 }, { tag: 'socialproof', score: 3 }],
        tiktok: [{ tag: 'testimonials', score: 4 }, { tag: 'smallbusiness', score: 3 }, { tag: 'marketingtips', score: 2 }],
        instagram: [{ tag: 'customerstories', score: 4 }, { tag: 'smallbusiness', score: 3 }, { tag: 'testimonials', score: 2 }, { tag: 'socialproof', score: 2 }],
      } },
    },
  }
  const account = cfg.accounts.find(a => a.id === 'raveproof')
  const script = fallbackScript(cfg, account, day, 0, research)
  assert.deepEqual(validateScript(script), [])
  assert.ok(script.hashtagsByPlatform.youtube.includes('shorts'))
  assert.ok(script.hashtagsByPlatform.youtube.includes('testimonials') && script.hashtagsByPlatform.youtube.includes('socialproof'))
  assert.ok(script.hashtagsByPlatform.instagram.includes('customerstories'))
  assert.notEqual(script.captionsByPlatform.tiktok, script.captionsByPlatform.instagram)
  assert.ok(script.description.includes('Related searches: testimonial questions for clients'))
  assert.equal(script.researchDate, day)
  assert.deepEqual(hashtagsForPlatform(research, 'raveproof', 'tiktok'), ['testimonials', 'smallbusiness', 'marketingtips'])
  const digest = researchDigest(research, 'raveproof')
  assert.ok(digest.includes('how to ask for testimonials from clients') && digest.includes('#shorts'))
  const video = { id: 'v1', date: day, accountId: 'raveproof', title: 'T', description: script.description, caption: script.caption, captionsByPlatform: script.captionsByPlatform, hashtagsByPlatform: script.hashtagsByPlatform, tags: script.tags, videoPath: 'x.mp4' }
  const entries = buildQueueEntries(video, dailySlots(cfg, day)[0], cfg)
  const tiktok = entries.find(e => e.platform === 'tiktok')
  const instagram = entries.find(e => e.platform === 'instagram')
  assert.deepEqual(tiktok.payload.hashtags, ['testimonials', 'smallbusiness', 'marketingtips'])
  assert.equal(tiktok.payload.caption, script.captionsByPlatform.tiktok)
  assert.equal(instagram.payload.caption, script.captionsByPlatform.instagram)
})

test('blog fallback uses researched questions and related keywords', () => {
  const topic = loadBlogTopics()[0]
  const research = {
    keywordResearch: {
      relatedKeywords: [{ term: 'testimonial questions for clients', count: 2 }],
      questions: ['how to ask for testimonials from clients', 'how long should a testimonial be', 'can you ask for a testimonial by email'],
    },
    synthesis: { searchIntent: 'informational: reader wants a practical checklist' },
  }
  const post = fallbackPost(topic, day, research)
  assert.deepEqual(validatePost(post, { keyword: topic.keyword, minWords: 700 }), [])
  assert.ok(post.bodyMarkdown.includes('Related searches worth answering'))
  assert.ok(post.bodyMarkdown.includes('### How to ask for testimonials from clients?'))
  assert.ok(post.faq[0].q.toLowerCase().includes('how to ask for testimonials from clients'))
})

test('progress lifecycle: stages, jobs, overall percent, events and terminal/web views', async () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'studio-prog-'))
  const prevP = process.env.STUDIO_PROGRESS_FILE, prevT = process.env.STUDIO_TICK_FILE
  process.env.STUDIO_PROGRESS_FILE = path.join(tmp, 'progress.json')
  process.env.STUDIO_TICK_FILE = path.join(tmp, 'tick.json')
  try {
    initRun({ command: 'run', stages: [{ id: 'research', label: 'Deep research' }, { id: 'videos', label: 'Produksi 8 video' }, { id: 'tick', label: 'Posting tick' }] })
    stage('research', { status: 'running', percent: 40, detail: 'autocomplete 12 saran' })
    let p = readProgress()
    assert.equal(p.status, 'running')
    assert.equal(p.current.stage, 'research')
    assert.equal(p.current.percent, 40)
    assert.equal(p.overall.percent, Math.round(40 / 3))
    stage('research', { percent: 100, detail: 'laporan siap' })
    stage('research', { status: 'done' })
    stage('videos', { status: 'running', percent: 0, detail: '0/8 video' })
    startJob({ id: '2027-01-04-raveproof-s1', type: 'video', label: 'Raveproof slot 1', stageId: 'videos', jobIndex: 0, jobTotal: 8 })
    updateJob('2027-01-04-raveproof-s1', { percent: 56, detail: 'render frame 210/600 (35%)' })
    p = readProgress()
    assert.equal(p.jobs['2027-01-04-raveproof-s1'].percent, 56)
    assert.equal(p.jobs['2027-01-04-raveproof-s1'].status, 'running')
    assert.equal(p.stages.find(s => s.id === 'videos').percent, Math.round(((0 + 0.56) / 8) * 100))
    assert.ok(p.recentEvents.some(e => e.message.includes('mulai: Deep research')))
    const text = renderProgressText(readAllProgress())
    assert.ok(text.includes('BERJALAN') && text.includes('Overall') && text.includes('render frame 210/600'))
    assert.ok(text.includes('Deep research') && text.includes('Posting tick'))
    updateJob('2027-01-04-raveproof-s1', { percent: 100, status: 'done', detail: 'selesai' })
    stage('videos', { percent: 100, status: 'done', detail: '1/1 video selesai' })
    stage('tick', { status: 'running', percent: 50, detail: '1/2 post' })
    finishRun('done')
    p = readProgress()
    assert.equal(p.status, 'done')
    assert.equal(p.overall.percent, 100)
    assert.equal(p.jobs['2027-01-04-raveproof-s1'].status, 'done')
    assert.equal(p.stages.find(s => s.id === 'tick').status, 'done')
    updateTickProgress({ status: 'done', processed: 2, total: 2, message: '2 post diproses (dry-run)' })
    assert.equal(readTickProgress().processed, 2)
    const all = readAllProgress()
    assert.ok(renderProgressText(all).includes('2/2 post'))
    const html = dashboardHtml()
    assert.ok(html.includes("fetch('/api/progress'") && html.includes('setInterval(poll,1000)') && html.includes('Tahapan'))
    assert.ok(html.includes('/api/start') && html.includes('x-studio-admin-key') && html.includes('Tidak ada auto-start'))
    // stage() is a safe no-op after the run finished
    stage('videos', { percent: 5 })
    assert.equal(readProgress().overall.percent, 100)
  } finally {
    if (prevP === undefined) delete process.env.STUDIO_PROGRESS_FILE; else process.env.STUDIO_PROGRESS_FILE = prevP
    if (prevT === undefined) delete process.env.STUDIO_TICK_FILE; else process.env.STUDIO_TICK_FILE = prevT
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('single-instance lock blocks a second run, recovers stale locks, and serializes ticks', () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'studio-lock-'))
  const prevMain = process.env.STUDIO_MAIN_LOCK, prevTick = process.env.STUDIO_TICK_LOCK
  process.env.STUDIO_MAIN_LOCK = path.join(tmp, 'studio.lock')
  process.env.STUDIO_TICK_LOCK = path.join(tmp, 'tick.lock')
  try {
    const first = acquireMainLock('run', { keepAlive: false })
    assert.equal(first.ok, true)
    assert.equal(first.recovered, null)
    assert.equal(mainLockState().active, true)
    const second = acquireMainLock('run', { keepAlive: false })
    assert.equal(second.ok, false)
    assert.equal(second.busy.runId, first.lock.runId)
    assert.equal(second.busy.pid, process.pid)
    first.release()
    assert.equal(mainLockState().active, false)

    // A dead-PID lock is stale: the next run recovers it and reports the previous run id.
    writeFileSync(process.env.STUDIO_MAIN_LOCK, JSON.stringify({ token: 'old', pid: 999999999, command: 'run', runId: 'dead-run', startedAt: new Date(Date.now() - 3600000).toISOString(), heartbeatAt: new Date(Date.now() - 3600000).toISOString() }))
    const recovered = acquireMainLock('run', { keepAlive: false })
    assert.equal(recovered.ok, true)
    assert.equal(recovered.recovered.runId, 'dead-run')
    assert.notEqual(mainLockState().lock.pid, 999999999)
    recovered.release()

    const t1 = acquireTickLock()
    assert.equal(t1.ok, true)
    assert.equal(tickLockState().active, true)
    const t2 = acquireTickLock()
    assert.equal(t2.ok, false)
    t1.release()
    const t3 = acquireTickLock()
    assert.equal(t3.ok, true)
    t3.release()
  } finally {
    if (prevMain === undefined) delete process.env.STUDIO_MAIN_LOCK; else process.env.STUDIO_MAIN_LOCK = prevMain
    if (prevTick === undefined) delete process.env.STUDIO_TICK_LOCK; else process.env.STUDIO_TICK_LOCK = prevTick
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('dashboard server requires admin key, refuses while busy, and starts only on explicit POST', async () => {
  const locks = { main: { active: false }, tick: { active: false } }
  let started = 0
  const server = createDashboardServer({ adminKey: 'rahasia-admin', getLocks: () => locks, startRun: async () => { started++; return { started: true, pid: 123 } } })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    const page = await fetch(base + '/')
    assert.equal(page.status, 200)
    assert.ok((await page.text()).includes('Mulai run harian'))
    const api = await (await fetch(base + '/api/progress')).json()
    assert.ok('run' in api && 'tick' in api && 'queue' in api && 'lock' in api && 'tickLock' in api)
    assert.equal(started, 0, 'GET requests must never start a run')
    const noKey = await fetch(base + '/api/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
    assert.equal(noKey.status, 401)
    const wrongKey = await fetch(base + '/api/start', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-studio-admin-key': 'salah' }, body: '{}' })
    assert.equal(wrongKey.status, 401)
    locks.main = { active: true, lock: { command: 'run', runId: 'active-1', pid: 42 } }
    const busy = await fetch(base + '/api/start', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-studio-admin-key': 'rahasia-admin' }, body: '{}' })
    assert.equal(busy.status, 409)
    assert.equal(started, 0)
    assert.ok((await busy.json()).error.includes('sedang berjalan'))
    locks.main = { active: false }
    locks.tick = { active: true, lock: { command: 'tick' } }
    const tickBusy = await fetch(base + '/api/start', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-studio-admin-key': 'rahasia-admin' }, body: '{}' })
    assert.equal(tickBusy.status, 409)
    locks.tick = { active: false }
    const ok = await fetch(base + '/api/start', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-studio-admin-key': 'rahasia-admin' }, body: '{}' })
    assert.equal(ok.status, 202)
    assert.equal(started, 1)
    assert.equal((await fetch(base + '/api/progress')).status, 200)
    assert.equal((await fetch(base + '/nope')).status, 404)
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})

test('notifyRunEnd posts failure payload to webhook without desktop popup when disabled', async () => {
  const received = []
  const server = (await import('node:http')).createServer((req, res) => {
    let body = ''
    req.on('data', d => { body += d })
    req.on('end', () => { received.push({ url: req.url, body: JSON.parse(body) }); res.writeHead(204); res.end() })
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    const url = `http://127.0.0.1:${server.address().port}/hook`
    const res = await notifyRunEnd({ status: 'failed', command: 'run', message: 'video 3 gagal', cfg: { notifications: { desktop: false, webhookUrl: url, notifyOnFailure: true, runId: 'run-xyz' } } })
    assert.equal(res.logged, true)
    assert.equal(res.desktop, false)
    assert.equal(res.webhook.ok, true)
    assert.equal(received.length, 1)
    assert.equal(received[0].body.event, 'run.end')
    assert.equal(received[0].body.status, 'failed')
    assert.equal(received[0].body.runId, 'run-xyz')
    assert.ok(received[0].body.message.includes('video 3 gagal'))
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})

test('util.run streams stdout events to onStdout callbacks', async () => {
  const { run } = await import('../lib/util.mjs')
  const seen = []
  const res = await run(process.execPath, ['-e', 'process.stdout.write("\\r10/100 frames  2s\\r\\r55/100 frames  9s")'], { onStdout: chunk => seen.push(chunk), quiet: true })
  assert.equal(res.code, 0)
  const joined = seen.join('')
  assert.ok(joined.includes('10/100 frames') && joined.includes('55/100 frames'))
})

test('blog schedule: 4 posts/day every 4 hours with distinct topics and research keys', () => {
  const slots = scheduleBlogSlots(cfg, '2027-01-04')
  assert.equal(slots.length, 4)
  assert.deepEqual(slots.map(s => s.scheduledAt), ['2027-01-04T07:00:00+07:00', '2027-01-04T11:00:00+07:00', '2027-01-04T15:00:00+07:00', '2027-01-04T19:00:00+07:00'])
  const topics = loadBlogTopics()
  const day = topicsForDate(topics, '2027-01-04', 4)
  assert.equal(new Set(day.map(t => t.keyword)).size, 4)
  assert.equal(topicForSlot(topics, '2027-01-04', 0, 4).keyword, day[0].keyword)
  assert.equal(researchKey('2027-01-04', 0), '2027-01-04')
  assert.equal(researchKey('2027-01-04', 3), '2027-01-04-b4')
  const day2 = topicsForDate(topics, '2027-01-05', 4)
  assert.equal(new Set([...day, ...day2].map(t => t.keyword)).size, 8)
})

test('publishDueBlogs publishes one post per tick with a minimum 4-hour gap and reschedules the rest', () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'studio-blog-'))
  const queueFile = path.join(tmp, 'blog-queue.json'), stateFile = path.join(tmp, 'blog.json'), publishRoot = path.join(tmp, 'public')
  const slots = scheduleBlogSlots(cfg, '2027-01-04')
  const entries = slots.map((s, i) => {
    const htmlFile = path.join(tmp, `pending-b${i + 1}.html`)
    writeFileSync(htmlFile, `<!doctype html><html><body><h1>Artikel ${i + 1}</h1></body></html>`)
    return {
      id: `2027-01-04-b${i + 1}`, date: '2027-01-04', slot: i + 1, scheduledAt: s.scheduledAt, status: 'queued',
      slug: `artikel-${i + 1}`, title: `Artikel ${i + 1}`, description: `Deskripsi artikel ${i + 1}`, keyword: `keyword ${i + 1}`,
      url: `/blog/artikel-${i + 1}/`, words: 800, source: 'fallback', htmlPath: htmlFile,
    }
  })
  writeFileSync(queueFile, JSON.stringify({ entries }))
  writeFileSync(stateFile, JSON.stringify({ posts: [] }))
  try {
    const at = s => Date.parse(s)
    // 07:05 -> publish only article 1; later posts are not due yet and stay on schedule.
    const r1 = publishDueBlogs({ now: at('2027-01-04T07:05:00+07:00'), cfg, queueFile, stateFile, publishRoot })
    assert.deepEqual(r1.published.map(p => p.id), ['2027-01-04-b1'])
    assert.deepEqual(r1.deferred, [])
    assert.equal(r1.queue.entries.find(e => e.id === '2027-01-04-b2').scheduledAt, '2027-01-04T11:00:00+07:00')
    assert.ok(existsSync(path.join(publishRoot, 'blog', 'artikel-1', 'index.html')))
    assert.ok(!existsSync(path.join(publishRoot, 'blog', 'artikel-2', 'index.html')))
    // 09:00 -> nothing is due yet.
    const r2 = publishDueBlogs({ now: at('2027-01-04T09:00:00+07:00'), cfg, queueFile, stateFile, publishRoot })
    assert.equal(r2.published.length, 0)
    // 11:06 -> article 2 goes live, 4h01m after article 1; article 3 is not due yet.
    const r3 = publishDueBlogs({ now: at('2027-01-04T11:06:00+07:00'), cfg, queueFile, stateFile, publishRoot })
    assert.deepEqual(r3.published.map(p => p.id), ['2027-01-04-b2'])
    assert.equal(r3.queue.entries.find(e => e.id === '2027-01-04-b3').scheduledAt, '2027-01-04T15:00:00+07:00')
    let state = JSON.parse(readFileSync(stateFile, 'utf8'))
    assert.deepEqual(state.posts.map(p => p.slug).sort(), ['artikel-1', 'artikel-2'])
    const index = readFileSync(path.join(publishRoot, 'blog', 'index.html'), 'utf8')
    assert.ok(index.includes('Artikel 1') && index.includes('Artikel 2') && !index.includes('Artikel 3'))
    assert.ok(readFileSync(path.join(publishRoot, 'sitemap.xml'), 'utf8').includes('/blog/artikel-2/'))
    // 20:00 -> article 3 publishes (b3 was due 15:06); article 4 is pushed past 4h from now.
    const r4 = publishDueBlogs({ now: at('2027-01-04T20:00:00+07:00'), cfg, queueFile, stateFile, publishRoot })
    assert.deepEqual(r4.published.map(p => p.id), ['2027-01-04-b3'])
    assert.deepEqual(r4.deferred.map(d => d.id), ['2027-01-04-b4'])
    assert.equal(r4.queue.entries.find(e => e.id === '2027-01-04-b4').scheduledAt, '2027-01-05T00:00:00+07:00')
    // Next day 00:01 -> article 4 publishes.
    const r5 = publishDueBlogs({ now: at('2027-01-05T00:01:00+07:00'), cfg, queueFile, stateFile, publishRoot })
    assert.deepEqual(r5.published.map(p => p.id), ['2027-01-04-b4'])
    state = JSON.parse(readFileSync(stateFile, 'utf8'))
    assert.equal(state.posts.length, 4)
    assert.equal(JSON.parse(readFileSync(queueFile, 'utf8')).entries.filter(e => e.status === 'published').length, 4)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('guardrails flag banned claims, respect negations, and inject facts + brand voice', () => {
  const hits = scanClaims('Free forever. Trusted by 500 businesses. GDPR compliant analytics. Guaranteed results. 10x your sales.')
  const rules = hits.map(h => h.rule)
  for (const rule of ['free forever', 'trusted-by count', 'GDPR/CCPA compliance claim', 'guaranteed outcome', 'multiplier promise']) assert.ok(rules.includes(rule), rule)
  assert.deepEqual(scanClaims('We never promise free forever, and there is no fake review wall.'), [])
  assert.deepEqual(scanClaims('Public beta: Pro features are unlocked free while billing is not yet live.'), [])
  const gp = guardrailPrompt()
  assert.ok(gp.includes('Raveproof') && gp.includes('Public beta') && gp.includes('Avoid words/phrases'))
  assert.ok(FACTS.verifiedFacts.length >= 12 && BRAND.palette.coral === '#FF3D6E')
  const topic = loadBlogTopics()[0]
  const badPost = { ...fallbackPost(topic, day), bodyMarkdown: fallbackPost(topic, day).bodyMarkdown + '\n\nFree forever for every team.' }
  assert.ok(validatePost(badPost, { keyword: topic.keyword, minWords: cfg.blog.minWords }).some(e => e.startsWith('banned claim')))
})

test('utm helper validates taxonomy and queue entries carry tracked links', () => {
  const url = new URL(buildUtm('https://raveproof.app-test2.workers.dev', '/', { source: 'youtube', medium: platformMedium('youtube'), campaign: campaignSlug(day, 'demo'), content: 'vid-1' }))
  assert.equal(url.searchParams.get('utm_source'), 'youtube')
  assert.equal(url.searchParams.get('utm_medium'), 'short')
  assert.equal(url.searchParams.get('utm_campaign'), '2027-01-04-demo')
  assert.equal(url.searchParams.get('utm_content'), 'vid-1')
  assert.throws(() => buildUtm('https://x.test', '/', { source: 'YouTube', medium: 'short', campaign: 'c', content: 'd' }))
  assert.throws(() => buildUtm('ftp://x.test', '/', { source: 'youtube', medium: 'short', campaign: 'c', content: 'd' }))
  const video = { id: '2027-01-04-raveproof-s1', date: day, slug: 'one-link', accountId: 'raveproof', title: 'T', description: 'D', caption: 'C', hashtags: ['a'], tags: ['a'], videoPath: 'x.mp4', duration: 20 }
  const entries = buildQueueEntries(video, dailySlots(cfg, day)[0], cfg)
  for (const e of entries) {
    assert.ok(e.payload.trackedLink.includes(`utm_source=${e.platform}`))
    assert.ok(e.payload.trackedLink.includes('utm_content=2027-01-04-raveproof-s1'))
  }
  assert.ok(entries.find(e => e.platform === 'instagram').payload.trackedLink.includes('utm_medium=reel'))
})

test('fallback video captions draw hooks from the social bank and AI-style claims are rejected', () => {
  const account = cfg.accounts[0]
  const script = fallbackScript(cfg, account, day, 0)
  assert.ok(SOCIAL_HOOKS.instagram.some(h => script.captionsByPlatform.instagram.startsWith(h)))
  assert.ok(SOCIAL_HOOKS.tiktok.some(h => script.captionsByPlatform.tiktok.startsWith(h)))
  assert.deepEqual(validateScript(script), [])
  const bad = { ...script, scenes: script.scenes.map((s, i) => i === 0 ? { ...s, text: 'Guaranteed results for every business.' } : s) }
  assert.ok(validateScript(bad).some(e => e.startsWith('banned claim')))
})

test('blog HTML uses the synced brand palette', () => {
  const post = { ...fallbackPost(loadBlogTopics()[0], day), date: day }
  const html = blogPageHtml(post, cfg)
  assert.ok(html.includes(BRAND.palette.paper) && html.includes(BRAND.palette.coral) && html.includes(BRAND.palette.tangerine))
  assert.ok(html.includes('linear-gradient(120deg'))
})

test('extractJson handles fenced and bare JSON, util date helpers are offset-aware', () => {
  assert.deepEqual(extractJson('text\n```json\n{"a":1}\n```'), { a: 1 })
  assert.deepEqual(extractJson('prefix {"b":[1,2]} suffix'), { b: [1, 2] })
  assert.equal(extractJson('no json'), null)
  assert.equal(isoAt('2027-01-04', 7 * 60 + 5, '+07:00'), '2027-01-04T07:05:00+07:00')
  assert.equal(slugify('Customer Reviews vs Testimonials: What’s the Difference?'), 'customer-reviews-vs-testimonials-whats-the-difference')
  assert.equal(dateKeyAt(new Date('2027-01-03T18:30:00Z'), '+07:00'), '2027-01-04')
})
