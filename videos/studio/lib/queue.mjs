// Posting queue: deterministic daily slots (4 videos/account by default) and a stateful queue for social posts.
import { existsSync } from 'node:fs'
import path from 'node:path'
import { readJson, writeJson, isoAt, appendJsonl, log, STATE_DIR } from './util.mjs'
import { publishPost } from './providers.mjs'
import { updateTickProgress, stage } from './progress.mjs'
import { buildUtm, platformMedium, campaignSlug } from './utm.mjs'

export const QUEUE_FILE = path.join(STATE_DIR, 'queue.json')
export const LEDGER_FILE = path.join(STATE_DIR, 'ledger.jsonl')

// One slot per video for each account, spread across the posting window. Total = accounts × videosPerAccount.
export function dailySlots(cfg, dateKey) {
  const { windowStartHour: start, windowEndHour: end, accountOffsetMinutes = 0 } = cfg.posting
  const n = cfg.daily.videosPerAccount
  const span = (end - start) * 60
  const slots = []
  cfg.accounts.forEach((account, ai) => {
    for (let i = 0; i < n; i++) {
      const frac = n === 1 ? 0 : i / (n - 1)
      const minutes = Math.round(start * 60 + frac * (span - 35) + ai * accountOffsetMinutes + ai * 4)
      slots.push({ accountId: account.id, slot: i, minutes, scheduledAt: isoAt(dateKey, minutes, cfg.timezone) })
    }
  })
  return slots
}

export function buildQueueEntries(video, slot, cfg) {
  const account = cfg.accounts.find(a => a.id === video.accountId)
  const platforms = account?.platforms || []
  const delays = cfg.posting.platformDelayMinutes || {}
  return platforms.map(platform => {
    const minutes = slot.minutes + (delays[platform] || 0)
    const caption = video.captionsByPlatform?.[platform] || video.caption
    const hashtags = video.hashtagsByPlatform?.[platform] || video.hashtags
    let trackedLink = null
    try {
      trackedLink = buildUtm(cfg.siteBaseUrl, '/', { source: platform, medium: platformMedium(platform), campaign: campaignSlug(video.date, video.slug || video.id), content: video.id })
    } catch {}
    return {
      id: `${video.id}-${platform}`,
      videoId: video.id,
      accountId: video.accountId,
      platform,
      status: 'queued',
      scheduledAt: isoAt(video.date, minutes, cfg.timezone),
      createdAt: new Date().toISOString(),
      attempts: 0,
      payload: {
        title: video.title,
        description: video.description,
        caption,
        hashtags,
        tags: video.tags,
        trackedLink,
        videoPath: video.videoPath,
        duration: video.duration,
      },
    }
  })
}

export function loadQueue(file = QUEUE_FILE) {
  return readJson(file, { entries: [] })
}

export function saveQueue(queue, file = QUEUE_FILE) {
  writeJson(file, queue)
}

// Adds entries, skipping any id already present (idempotent for reruns).
export function enqueue(queue, entries) {
  const ids = new Set(queue.entries.map(e => e.id))
  let added = 0
  for (const entry of entries) {
    if (!ids.has(entry.id)) { queue.entries.push(entry); ids.add(entry.id); added++ }
  }
  return added
}

export function dueEntries(queue, now = Date.now()) {
  return queue.entries.filter(e => e.status === 'queued' && Date.parse(e.scheduledAt) <= now)
}

// Process due posts. Live posting only happens when cfg.posting.live is true AND live is not forced off.
export async function tick({ now = Date.now(), cfg, live = null, queueFile = QUEUE_FILE, ledgerFile = LEDGER_FILE } = {}) {
  const queue = loadQueue(queueFile)
  const due = dueEntries(queue, now)
  const liveMode = live === null ? !!cfg.posting.live : !!live
  const results = []
  const t0 = Date.now()
  updateTickProgress({ status: 'running', finishedAt: null, processed: 0, total: due.length, current: null, startedAt: new Date(t0).toISOString(), message: due.length ? `memproses ${due.length} post jatuh tempo` : 'tidak ada post jatuh tempo' })
  stage('tick', { status: 'running', percent: 0, detail: `${due.length} post jatuh tempo (${liveMode ? 'live' : 'dry-run'})` })
  for (const [i, entry] of due.entries()) {
    entry.attempts = (entry.attempts || 0) + 1
    entry.lastAttemptAt = new Date(now).toISOString()
    updateTickProgress({ processed: i, current: { id: entry.id, platform: entry.platform, accountId: entry.accountId }, message: `${i + 1}/${due.length}: ${entry.platform} · ${entry.accountId}` })
    stage('tick', { percent: Math.round((i / Math.max(1, due.length)) * 100), detail: `${i + 1}/${due.length} ${entry.platform} ${entry.accountId}` })
    try {
      const res = await publishPost(entry, { cfg, live: liveMode })
      entry.status = liveMode ? 'posted' : 'done'
      entry.dryRun = !liveMode
      entry.postedAt = new Date(now).toISOString()
      entry.result = res
      appendJsonl(ledgerFile, { at: entry.postedAt, id: entry.id, platform: entry.platform, accountId: entry.accountId, videoId: entry.videoId, mode: liveMode ? 'live' : 'dry-run', result: res })
      results.push({ id: entry.id, status: entry.status })
    } catch (err) {
      entry.lastError = String(err?.message || err).slice(0, 500)
      entry.status = entry.attempts >= (cfg.posting.maxAttempts || 3) ? 'failed' : 'queued'
      results.push({ id: entry.id, status: entry.status, error: entry.lastError })
    }
    updateTickProgress({ processed: i + 1, message: `${i + 1}/${due.length} post diproses` })
  }
  if (due.length) saveQueue(queue, queueFile)
  const failed = results.filter(r => r.status === 'failed').length
  updateTickProgress({ status: 'done', finishedAt: new Date().toISOString(), processed: due.length, total: due.length, current: null, message: due.length ? `${due.length} post diproses (${liveMode ? 'live' : 'dry-run'})${failed ? `, ${failed} gagal` : ''}` : 'tidak ada post jatuh tempo', lastResult: { processed: due.length, failed, mode: liveMode ? 'live' : 'dry-run', at: new Date().toISOString() } })
  stage('tick', { percent: 100, detail: due.length ? `${due.length} post diproses · ${failed} gagal` : 'tidak ada post jatuh tempo' })
  if (due.length) log('tick', { processed: results.length, live: liveMode })
  return { processed: results.length, results, remaining: queue.entries.filter(e => e.status === 'queued').length }
}

export function queueVideo(video, slot, cfg, queueFile = QUEUE_FILE) {
  const queue = loadQueue(queueFile)
  const entries = buildQueueEntries(video, slot, cfg)
  const added = enqueue(queue, entries)
  // Re-rendering a video refreshes payloads that have not been posted yet.
  for (const fresh of entries) {
    const existing = queue.entries.find(e => e.id === fresh.id)
    if (existing && existing.status === 'queued') existing.payload = fresh.payload
  }
  saveQueue(queue, queueFile)
  return added
}

export function validatePayload(entry, repoRoot) {
  const errors = []
  const p = entry.payload || {}
  if (!p.title || !p.caption) errors.push('missing title/caption')
  if (!p.videoPath) errors.push('missing videoPath')
  else if (!existsSync(path.resolve(repoRoot, p.videoPath))) errors.push('video file missing: ' + p.videoPath)
  return errors
}
