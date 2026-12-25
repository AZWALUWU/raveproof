// Platform publishers. Default mode is dry-run (nothing leaves this machine).
// Live mode requires cfg.posting.live + credentials in the environment (see README).
import { readFileSync, statSync, existsSync } from 'node:fs'
import path from 'node:path'
import { REPO_DIR, truncate, log } from './util.mjs'

const REQUIRED_ENV = {
  youtube: ['YOUTUBE_CLIENT_ID', 'YOUTUBE_CLIENT_SECRET', 'YOUTUBE_REFRESH_TOKEN'],
  tiktok: ['TIKTOK_ACCESS_TOKEN'],
  instagram: ['IG_USER_ID', 'IG_ACCESS_TOKEN', 'PUBLIC_MEDIA_BASE_URL'],
}

function payloadFile(entry) {
  const rel = entry.payload?.videoPath || ''
  const file = path.resolve(REPO_DIR, rel)
  const errors = []
  if (!entry.payload?.title || !entry.payload?.caption) errors.push('missing title/caption')
  if (!rel) errors.push('missing videoPath')
  else if (!existsSync(file)) errors.push('video file missing: ' + rel)
  else if (statSync(file).size < 10_000) errors.push('video file too small: ' + rel)
  if (errors.length) throw new Error(errors.join('; '))
  return file
}

function requireEnv(platform) {
  const missing = REQUIRED_ENV[platform].filter(k => !process.env[k])
  if (missing.length) throw new Error(`${platform} live posting not configured: missing ${missing.join(', ')}`)
}

async function youtube(entry, cfg, file) {
  requireEnv('youtube')
  let token = process.env.YOUTUBE_ACCESS_TOKEN
  if (!token) {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.YOUTUBE_CLIENT_ID,
        client_secret: process.env.YOUTUBE_CLIENT_SECRET,
        refresh_token: process.env.YOUTUBE_REFRESH_TOKEN,
        grant_type: 'refresh_token',
      }),
    })
    const data = await res.json()
    if (!res.ok || !data.access_token) throw new Error('youtube token refresh failed: ' + JSON.stringify(data).slice(0, 300))
    token = data.access_token
  }
  const p = entry.payload
  const body = readFileSync(file)
  const description = truncate([
    p.description,
    p.trackedLink && !String(p.description || '').includes(p.trackedLink) ? p.trackedLink : '',
    (p.hashtags || []).map(h => '#' + h).join(' '),
  ].filter(Boolean).join('\n\n'), 4900)
  const meta = {
    snippet: { title: truncate(p.title, 95), description, tags: (p.tags || []).slice(0, 15), categoryId: '22' },
    status: { privacyStatus: cfg.posting.privacy?.youtube || 'public', selfDeclaredMadeForKids: false },
  }
  const init = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Length': String(body.length),
      'X-Upload-Content-Type': 'video/mp4',
    },
    body: JSON.stringify(meta),
  })
  if (!init.ok) throw new Error(`youtube init failed ${init.status}: ${(await init.text()).slice(0, 300)}`)
  const location = init.headers.get('location')
  if (!location) throw new Error('youtube resume location missing')
  const upload = await fetch(location, { method: 'PUT', headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(body.length) }, body })
  const result = await upload.json().catch(() => ({}))
  if (!upload.ok) throw new Error(`youtube upload failed ${upload.status}: ${JSON.stringify(result).slice(0, 300)}`)
  return { id: result.id, url: result.id ? `https://youtube.com/shorts/${result.id}` : null }
}

async function tiktok(entry, cfg, file) {
  requireEnv('tiktok')
  const p = entry.payload
  const body = readFileSync(file)
  const postInfo = {
    title: truncate([p.caption, (p.hashtags || []).map(h => '#' + h).join(' ')].filter(Boolean).join(' '), 150),
    privacy_level: cfg.posting.privacy?.tiktok || 'SELF_ONLY',
    disable_duet: false,
    disable_comment: false,
    disable_stitch: false,
  }
  const init = await fetch('https://open.tiktokapis.com/v2/post/publish/video/init/', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.TIKTOK_ACCESS_TOKEN}`, 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify({ post_info: postInfo, source_info: { source: 'FILE_UPLOAD', video_size: body.length, chunk_size: body.length, total_chunk_count: 1 } }),
  })
  const data = await init.json().catch(() => ({}))
  if (!init.ok || (data.error?.code && data.error.code !== 'ok')) throw new Error('tiktok init failed: ' + JSON.stringify(data).slice(0, 300))
  const uploadUrl = data.data?.upload_url
  if (!uploadUrl) throw new Error('tiktok upload_url missing')
  const put = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': 'video/mp4', 'Content-Range': `bytes 0-${body.length - 1}/${body.length}` },
    body,
  })
  if (!put.ok) throw new Error(`tiktok upload failed ${put.status}: ${(await put.text()).slice(0, 300)}`)
  return { publishId: data.data?.publish_id || null }
}

async function instagram(entry, cfg, file) {
  requireEnv('instagram')
  const p = entry.payload
  const base = process.env.PUBLIC_MEDIA_BASE_URL.replace(/\/+$/, '')
  const publicUrl = `${base}/${encodeURIComponent(path.basename(file))}`
  const token = process.env.IG_ACCESS_TOKEN
  const userId = process.env.IG_USER_ID
  const caption = truncate([p.caption, (p.hashtags || []).map(h => '#' + h).join(' ')].filter(Boolean).join('\n\n'), 2200)
  const create = await fetch(`https://graph.facebook.com/v21.0/${userId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ media_type: 'REELS', video_url: publicUrl, caption, access_token: token }),
  })
  const created = await create.json().catch(() => ({}))
  if (!create.ok || !created.id) throw new Error('instagram container failed: ' + JSON.stringify(created).slice(0, 300))
  for (let i = 0; i < 6; i++) {
    await new Promise(r => setTimeout(r, 5000))
    const status = await (await fetch(`https://graph.facebook.com/v21.0/${created.id}?fields=status_code&access_token=${encodeURIComponent(token)}`)).json().catch(() => ({}))
    if (status.status_code === 'FINISHED') break
    if (status.status_code === 'ERROR') throw new Error('instagram container error: ' + JSON.stringify(status).slice(0, 300))
  }
  const pub = await fetch(`https://graph.facebook.com/v21.0/${userId}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ creation_id: created.id, access_token: token }),
  })
  const published = await pub.json().catch(() => ({}))
  if (!pub.ok || !published.id) throw new Error('instagram publish failed: ' + JSON.stringify(published).slice(0, 300))
  return { id: published.id }
}

export async function publishPost(entry, { cfg, live = false } = {}) {
  const file = payloadFile(entry)
  if (!live) return { ok: true, dryRun: true, message: `dry-run ${entry.platform} for ${entry.accountId}`, scheduledAt: entry.scheduledAt }
  if (entry.platform === 'youtube') return youtube(entry, cfg, file)
  if (entry.platform === 'tiktok') return tiktok(entry, cfg, file)
  if (entry.platform === 'instagram') return instagram(entry, cfg, file)
  throw new Error('unknown platform: ' + entry.platform)
}

export function providerStatus(cfg) {
  const out = {}
  for (const [platform, keys] of Object.entries(REQUIRED_ENV)) {
    out[platform] = { ready: keys.every(k => !!process.env[k]), missing: keys.filter(k => !process.env[k]) }
  }
  out.liveEnabled = !!cfg.posting.live
  log('providers.status', out)
  return out
}
