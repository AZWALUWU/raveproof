#!/usr/bin/env node
// Raveproof content studio CLI. Run from anywhere: node videos/studio/cli.mjs <command>
import path from 'node:path'
import crypto from 'node:crypto'
import { spawn, spawnSync } from 'node:child_process'
import { openSync, closeSync, mkdirSync } from 'node:fs'
import { loadConfig, STUDIO_DIR, REPO_DIR, STATE_DIR, readJson, writeJson, log, dateKeyAt } from './lib/util.mjs'
import { generateDailyBlogs, publishDueBlogs } from './lib/blog.mjs'
import { ensureDailyVideos } from './lib/videos.mjs'
import { tick, loadQueue } from './lib/queue.mjs'
import { providerStatus } from './lib/providers.mjs'
import { ensureResearch, ensureDailyResearch, RESEARCH_PATHS } from './lib/research.mjs'
import { initRun, stage, finishRun, readAllProgress, readProgress, updateTickProgress } from './lib/progress.mjs'
import { renderProgressText } from './lib/progress-view.mjs'
import { acquireMainLock, acquireTickLock, mainLockState, tickLockState, describeLock } from './lib/lock.mjs'
import { notifyRunEnd } from './lib/notify.mjs'
import { createDashboardServer } from './lib/dashboard.mjs'

const argv = process.argv.slice(2)
const cmd = argv[0] || 'help'
const rest = argv.slice(1)

function opt(name, fallback = null) {
  const i = rest.indexOf('--' + name)
  if (i === -1) return fallback
  const next = rest[i + 1]
  return !next || next.startsWith('--') ? true : next
}
const has = name => rest.includes('--' + name)
const sleep = ms => new Promise(r => setTimeout(r, ms))

const cfg = loadConfig()
const dateKey = String(opt('date', dateKeyAt(new Date(), cfg.timezone)))
const live = has('live') ? true : has('dry') ? false : null

function usage() {
  console.log(`Raveproof content studio — manual only, tidak ada jadwal otomatis

  run [--date YYYY-MM-DD] [--force] [--limit N] [--account ID] [--live|--dry]
      Daily job: deep research 4 topik -> 4 blog ke antrean + 8 video -> queue -> publish yang jatuh tempo.
      Single-instance: jika proses lain masih berjalan, perintah ini ditolak (exit 2) dan proses lama tetap lanjut.
  research [--date] [--force]           Deep research 4 topik (1 dossier per artikel blog).
  blog [--date] [--force] [--deploy]     Generate 4 artikel/hari ke antrean pending (publish 1 per 4 jam lewat tick).
  videos [--date] [--force] [--limit N] [--account ID]  Produce videos + queue social posts.
  tick [--live|--dry]                    Publish blog yang jatuh tempo (maks 1 per tick, jeda min 4 jam) + post sosial due (dry-run unless live).
  retry [--date]                         Regenerate missing/failed videos + tick.
  watch [--once] [--follow] [--interval MS]  Live progress in the terminal (proses berjalan).
  dashboard [--port 4592]                Local web status page + admin-key manual start (no auto-start).
  status [--date]                        Print pipeline status.
  providers                              Show which posting credentials are present.
  selftest                               Run the studio self-checks.
`)
}

async function doResearch() {
  if (!cfg.research?.enabled) { log('research.disabled'); return null }
  const list = await ensureDailyResearch({ dateKey, cfg, force: has('force') })
  const dossiers = (list || []).filter(Boolean)
  console.log(JSON.stringify({
    date: dateKey, count: dossiers.length,
    dossiers: dossiers.map(r => ({ keyword: r.topic?.keyword, status: r.status, durationMs: r.durationMs, suggestions: r.keywordResearch?.suggestionCount, questions: r.keywordResearch?.questions?.length, ytVideos: r.youtube?.topVideos?.length, ytHashtags: r.youtube?.hashtags?.length, synthesis: r.synthesis?.source, report: `videos/studio/research/${r.storageKey || r.date}.md`, errors: r.errors?.length || 0 })),
  }, null, 2))
  return list
}

async function doBlog() {
  if (!cfg.blog?.enabled) { log('blog.disabled'); return null }
  const res = await generateDailyBlogs({ dateKey, cfg, force: has('force') })
  console.log(JSON.stringify({ date: res.date, total: res.total, created: res.created.map(e => ({ id: e.id, slug: e.slug, keyword: e.keyword, words: e.words, scheduledAt: e.scheduledAt, status: e.status })), existing: res.existing.map(e => ({ id: e.id, slug: e.slug, status: e.status, scheduledAt: e.scheduledAt })), failed: res.failed, note: 'Artikel masuk antrean pending; publish 1 per 1 lewat `cli tick` (minimal 4 jam antar artikel).' }, null, 2))
  if (res.failed?.length) process.exitCode = 1
  return { ...res, failures: res.failed?.length || 0 }
}

async function doVideos(force = false) {
  const limit = Number(opt('limit', 0)) || 0
  const res = await ensureDailyVideos({ dateKey, cfg, force: force || has('force'), limit, onlyAccount: opt('account') })
  console.log(JSON.stringify({ date: res.date, rendered: res.rendered.length, skipped: res.skipped.length, failed: res.failed }, null, 2))
  return res
}

async function runTick() {
  const blogRes = publishDueBlogs({ now: Date.now(), cfg })
  const res = await tick({ cfg, live })
  const failed = res.results.filter(r => r.status === 'failed').length
  const out = { blogPublished: blogRes.published, blogDeferred: blogRes.deferred, processed: res.processed, remaining: res.remaining, mode: (live ?? cfg.posting.live) ? 'live' : 'dry-run', failed }
  console.log(JSON.stringify(out, null, 2))
  stage('tick', { detail: `blog ${blogRes.published.length} dipublikasikan · ${res.processed} post diproses · ${failed} gagal` })
  if (blogRes.published.length) updateTickProgress({ message: `${res.processed} post diproses · ${blogRes.published.length} blog dipublikasikan${failed ? `, ${failed} post gagal` : ''}` })
  if (failed) { try { await notifyRunEnd({ status: 'failed', command: 'tick', message: `${failed} post gagal`, cfg }) } catch {} }
  return { ...res, blogPublished: blogRes.published, blogDeferred: blogRes.deferred }
}

// Standalone tick never collides with a running main job or another tick; it simply defers to the next interval.
async function doTick(insideRun = false) {
  if (insideRun) return runTick()
  const main = mainLockState()
  if (main.active) {
    updateTickProgress({ status: 'skipped', finishedAt: new Date().toISOString(), processed: 0, total: 0, current: null, message: `ditunda: ${main.lock?.command || 'run'} ${main.lock?.runId || ''} sedang berjalan`, lastResult: { skipped: true, reason: 'main run active', at: new Date().toISOString() } })
    log('tick.skipped', { reason: 'main run active', runId: main.lock?.runId, command: main.lock?.command })
    console.log(`tick ditunda: proses ${main.lock?.command || 'run'} (${main.lock?.runId || ''}) sedang berjalan; proses lama dilanjutkan sampai selesai, antrean diproses setelahnya.`)
    return { skipped: true, processed: 0, results: [], remaining: loadQueue().entries.filter(e => e.status === 'queued').length }
  }
  const tlock = acquireTickLock()
  if (!tlock.ok) {
    updateTickProgress({ status: 'skipped', finishedAt: new Date().toISOString(), processed: 0, total: 0, current: null, message: 'ditunda: tick lain sedang berjalan' })
    log('tick.skipped', { reason: 'tick active' })
    console.log('tick ditunda: tick lain sedang berjalan.')
    return { skipped: true, processed: 0, results: [], remaining: loadQueue().entries.filter(e => e.status === 'queued').length }
  }
  try { return await runTick() } finally { tlock.release() }
}

function doStatus() {
  const videos = readJson(path.join(STATE_DIR, 'videos.json'), { videos: {} }).videos
  const blog = readJson(path.join(STATE_DIR, 'blog.json'), { posts: [] }).posts
  const researchFile = path.join(RESEARCH_PATHS.STATE_RESEARCH_DIR, `${dateKey}.json`)
  const research = readJson(researchFile, null)
  const blogQueue = readJson(path.join(STATE_DIR, 'blog-queue.json'), { entries: [] })
  const blogCounts = {}
  for (const e of blogQueue.entries || []) blogCounts[e.status] = (blogCounts[e.status] || 0) + 1
  const queue = loadQueue()
  const todaysVideos = Object.values(videos).filter(v => v.date === dateKey)
  const counts = {}
  for (const e of queue.entries) counts[e.status] = (counts[e.status] || 0) + 1
  const dueToday = queue.entries.filter(e => e.scheduledAt.startsWith(dateKey))
  const progress = readProgress()
  const main = mainLockState()
  console.log(JSON.stringify({
    date: dateKey,
    lock: main.active ? { active: true, ...describeLock(main.lock) } : { active: false },
    progress: progress ? { status: progress.status, command: progress.command, percent: progress.overall?.percent, current: progress.current || null } : null,
    research: research ? { status: research.status, generatedAt: research.generatedAt, suggestions: research.keywordResearch?.suggestionCount, questions: research.keywordResearch?.questions?.length, ytVideos: research.youtube?.topVideos?.length, ytHashtags: research.youtube?.hashtags?.length, synthesis: research.synthesis?.source, report: `videos/studio/research/${dateKey}.md` } : null,
    videos: { ready: todaysVideos.length, ids: todaysVideos.map(v => v.id) },
    blog: { total: blog.length, latest: blog[0] ? { slug: blog[0].slug, date: blog[0].date, source: blog[0].source } : null },
    blogQueue: {
      total: (blogQueue.entries || []).length, byStatus: blogCounts,
      next: (blogQueue.entries || []).filter(e => e.status === 'queued').sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))[0]?.scheduledAt || null,
      queued: (blogQueue.entries || []).filter(e => e.status === 'queued').sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)).map(e => ({ id: e.id, slug: e.slug, scheduledAt: e.scheduledAt })),
    },
    queue: { total: queue.entries.length, byStatus: counts, today: dueToday.length, next: queue.entries.filter(e => e.status === 'queued').sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))[0]?.scheduledAt || null },
    providers: providerStatus(cfg),
  }, null, 2))
}

// Runs one stage inside an active run: marks running/done/failed automatically; inner code adds percent + detail.
async function runStage(id, fn) {
  stage(id, { status: 'running', percent: 0 })
  try {
    const res = await fn()
    stage(id, { status: 'done', percent: 100 })
    return res
  } catch (err) {
    stage(id, { status: 'failed', detail: String(err?.message || err).slice(0, 160) })
    throw err
  }
}

// If a previous run died mid-flight, keep its progress for inspection; state registries let the new run skip finished items.
function archiveInterruptedRun(recovered) {
  const p = readProgress()
  if (!p || !p.runId) return
  const crashed = p.status === 'running'
  const fromRecovered = recovered && (p.runId === recovered.runId || crashed)
  if (!crashed && !fromRecovered) return
  try {
    const dir = path.join(STATE_DIR, 'runs')
    mkdirSync(dir, { recursive: true })
    const file = path.join(dir, `${p.runId}.json`)
    writeJson(file, { ...p, status: 'interrupted', finishedAt: new Date().toISOString(), interruptedFrom: recovered?.runId || null })
    log('run.interrupted', { runId: p.runId, command: p.command, percent: p.overall?.percent, archived: path.relative(REPO_DIR, file).split(path.sep).join('/') })
    console.log(`Proses sebelumnya terputus (${p.command || 'run'} ${p.runId}, ${p.overall?.percent ?? 0}%). Arsip: ${path.relative(REPO_DIR, file).split(path.sep).join('/')}. Proses baru melanjutkan item yang belum selesai.`)
  } catch (err) {
    log('run.archiveFailed', { error: String(err?.message || err).slice(0, 160) })
  }
}

async function withRun(command, stageDefs, fn) {
  const lock = acquireMainLock(command)
  if (!lock.ok) {
    console.error(`Run ditolak: proses sebelumnya masih berjalan (${describeLock(lock.busy)}).`)
    console.error('Proses lama dibiarkan selesai sampai tuntas; proses baru tidak dijalankan dan tidak menimpa progres lama.')
    console.error('Pantau dengan: node videos/studio/cli.mjs watch   (atau buka dashboard)')
    process.exitCode = 2
    return { locked: true, busy: lock.busy }
  }
  let status = 'done', message = ''
  try {
    archiveInterruptedRun(lock.recovered)
    initRun({ command, stages: stageDefs })
    let result = null, error = null
    try { result = await fn() } catch (err) { error = err }
    const failures = result?.failures || 0
    status = error || failures ? 'failed' : 'done'
    message = error ? String(error.message || error).slice(0, 180) : failures ? `${failures} job gagal` : `selesai ${readProgress()?.overall?.percent ?? 0}%`
    finishRun(status, error ? String(error.message || error).slice(0, 180) : failures ? `${failures} job gagal` : '')
    try {
      const final = readProgress()
      await notifyRunEnd({ status, command, message, cfg: { ...cfg, notifications: { ...(cfg.notifications || {}), runId: final?.runId || null } } })
    } catch {}
    if (error) throw error
    return result
  } catch (err) {
    if (status !== 'failed') { try { finishRun('failed', String(err?.message || err).slice(0, 180)) } catch {} }
    throw err
  } finally {
    lock.release()
  }
}

async function doWatch() {
  const once = has('once'), follow = has('follow')
  const interval = Math.max(250, Number(opt('interval', 1000)) || 1000)
  const color = process.stdout.isTTY && !has('no-color')
  const clear = process.stdout.isTTY && !once && !has('no-clear')
  let sawRunning = false
  for (;;) {
    const all = readAllProgress()
    if (clear) process.stdout.write('\x1b[2J\x1b[H')
    process.stdout.write(renderProgressText(all, { color }) + '\n')
    const running = all.run?.status === 'running' || all.tick?.status === 'running'
    if (running) sawRunning = true
    if (once) break
    if (sawRunning && !running) break
    if (!sawRunning && !follow) break
    await sleep(interval)
  }
}

async function doDashboard() {
  const port = Number(opt('port', 4592)) || 4592
  const generated = !process.env.STUDIO_ADMIN_KEY
  const adminKey = process.env.STUDIO_ADMIN_KEY || crypto.randomBytes(5).toString('hex')
  const server = createDashboardServer({
    adminKey,
    getLocks: () => ({ main: mainLockState(), tick: tickLockState() }),
    startRun: () => {
      const locks = { main: mainLockState(), tick: tickLockState() }
      if (locks.main.active || locks.tick.active) throw new Error('Proses lain sedang berjalan; tunggu selesai.')
      const logsDir = path.join(STUDIO_DIR, 'logs')
      mkdirSync(logsDir, { recursive: true })
      const logFile = path.join(logsDir, 'manual-run.log')
      const fd = openSync(logFile, 'a')
      const child = spawn(process.execPath, [path.join(STUDIO_DIR, 'cli.mjs'), 'run'], { cwd: REPO_DIR, detached: true, stdio: ['ignore', fd, fd], windowsHide: true, env: process.env })
      child.unref()
      closeSync(fd)
      return { started: true, pid: child.pid, log: path.relative(REPO_DIR, logFile).split(path.sep).join('/'), message: 'Run harian dimulai manual oleh admin lewat dashboard.' }
    },
  })
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve) })
  console.log(`Studio dashboard: http://127.0.0.1:${port}`)
  console.log(`Admin key ${generated ? '(generated, tampil sekali, tidak disimpan)' : '(dari env STUDIO_ADMIN_KEY)'}: ${adminKey}`)
  console.log('Tidak ada auto-start. Hanya admin yang memasukkan key yang dapat memulai run manual lewat tombol dashboard.')
}

async function main() {
  if (cmd === 'help' || cmd === '--help' || cmd === '-h') return usage()
  if (cmd === 'run') {
    const defs = []
    if (!has('no-research') && cfg.research?.enabled) defs.push({ id: 'research', label: 'Deep research' })
    if (!has('no-blog') && cfg.blog?.enabled) defs.push({ id: 'blog', label: 'Blog SEO' })
    if (!has('no-videos')) defs.push({ id: 'videos', label: 'Produksi 8 video' })
    defs.push({ id: 'tick', label: 'Posting tick' })
    await withRun('run', defs, async () => {
      let failures = 0
      if (defs.some(d => d.id === 'research')) { try { await runStage('research', () => doResearch()) } catch (e) { failures++; console.error('research failed:', e.message) } }
      if (defs.some(d => d.id === 'blog')) { try { const b = await runStage('blog', () => doBlog()); failures += b?.failures || 0 } catch (e) { failures++; console.error('blog failed:', e.message) } }
      if (defs.some(d => d.id === 'videos')) { try { const v = await runStage('videos', () => doVideos(false)); failures += v.failed.length } catch (e) { failures++; console.error('videos failed:', e.message) } }
      try { const t = await runStage('tick', () => doTick(true)); failures += t.results.filter(r => r.status === 'failed').length } catch (e) { failures++; console.error('tick failed:', e.message) }
      if (failures) process.exitCode = 1
      return { failures }
    })
    return
  }
  if (cmd === 'research') {
    await withRun('research', [{ id: 'research', label: 'Deep research' }], () => runStage('research', () => doResearch()))
    return
  }
  if (cmd === 'blog') {
    const defs = [{ id: 'blog', label: 'Blog SEO' }]
    if (has('deploy')) defs.push({ id: 'deploy', label: 'Deploy situs' })
    await withRun('blog', defs, async () => {
      const res = await runStage('blog', () => doBlog())
      if (has('deploy')) {
        await runStage('deploy', async () => {
          const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
          const b = spawnSync(npm, ['run', 'build'], { cwd: REPO_DIR, stdio: 'inherit', shell: process.platform === 'win32' })
          if (b.status !== 0) throw new Error('site build failed')
          const d = spawnSync('npx', ['wrangler', 'deploy'], { cwd: REPO_DIR, stdio: 'inherit', shell: process.platform === 'win32' })
          if (d.status !== 0) throw new Error('wrangler deploy failed')
        })
      }
      return res
    })
    return
  }
  if (cmd === 'videos') {
    await withRun('videos', [{ id: 'videos', label: 'Produksi video' }], async () => {
      const res = await runStage('videos', () => doVideos(false))
      if (res.failed.length) process.exitCode = 1
      return { failures: res.failed.length }
    })
    return
  }
  if (cmd === 'tick') {
    const res = await doTick(false)
    if (res.results.some(r => r.status === 'failed')) process.exitCode = 1
    return
  }
  if (cmd === 'retry') {
    await withRun('retry', [{ id: 'videos', label: 'Regenerate video' }, { id: 'tick', label: 'Posting tick' }], async () => {
      let failures = 0
      try { const v = await runStage('videos', () => doVideos(true)); failures += v.failed.length } catch (e) { failures++; console.error('videos failed:', e.message) }
      try { const t = await runStage('tick', () => doTick(true)); failures += t.results.filter(r => r.status === 'failed').length } catch (e) { failures++; console.error('tick failed:', e.message) }
      if (failures) process.exitCode = 1
      return { failures }
    })
    return
  }
  if (cmd === 'watch') return doWatch()
  if (cmd === 'dashboard') return doDashboard()
  if (cmd === 'status') return doStatus()
  if (cmd === 'providers') return providerStatus(cfg)
  if (cmd === 'selftest') {
    const r = spawnSync(process.execPath, ['--test', path.join(STUDIO_DIR, 'tests', 'studio.test.mjs')], { cwd: REPO_DIR, stdio: 'inherit' })
    process.exitCode = r.status ?? 1
    return
  }
  usage()
  process.exitCode = 1
}

main().catch(err => {
  console.error(err?.stack || err)
  try { const p = readProgress(); if (p?.status === 'running') finishRun('failed', String(err?.message || err).slice(0, 180)) } catch {}
  process.exit(1)
})
