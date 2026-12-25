// Local dashboard HTTP server: read-only progress + admin-key gated manual start (never auto-starts runs).
import http from 'node:http'
import crypto from 'node:crypto'
import { readAllProgress } from './progress.mjs'
import { dashboardHtml } from './progress-view.mjs'
import { loadQueue } from './queue.mjs'

function safeEqual(a, b) {
  const ab = Buffer.from(String(a || ''), 'utf8'), bb = Buffer.from(String(b || ''), 'utf8')
  if (!ab.length || ab.length !== bb.length) return false
  return crypto.timingSafeEqual(ab, bb)
}

function queueSummary() {
  const q = loadQueue()
  const counts = {}
  for (const e of q.entries) counts[e.status] = (counts[e.status] || 0) + 1
  return {
    total: q.entries.length,
    byStatus: counts,
    next: q.entries.filter(e => e.status === 'queued').sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))[0]?.scheduledAt || null,
  }
}

export function createDashboardServer({ adminKey, startRun, getLocks = () => ({ main: null, tick: null }) }) {
  return http.createServer((req, res) => {
    const json = (status, data) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)) }
    const url = req.url || '/'
    if (req.method === 'GET' && (url === '/' || url.startsWith('/?'))) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
      res.end(dashboardHtml())
      return
    }
    if (req.method === 'GET' && url.startsWith('/api/progress')) {
      const progress = readAllProgress()
      const locks = getLocks()
      json(200, { ...progress, lock: locks.main || { active: false }, tickLock: locks.tick || { active: false }, queue: queueSummary() })
      return
    }
    if (req.method === 'POST' && url.startsWith('/api/start')) {
      const key = req.headers['x-studio-admin-key']
      if (!safeEqual(key, adminKey)) {
        json(401, { ok: false, error: 'Admin key salah atau belum diisi.' })
        return
      }
      const locks = getLocks()
      const busy = locks.main?.active ? { kind: 'main', lock: locks.main.lock } : locks.tick?.active ? { kind: 'tick', lock: locks.tick.lock } : null
      if (busy) {
        json(409, { ok: false, error: `Proses lain sedang berjalan (${busy.kind}); proses tersebut dibiarkan selesai. Coba lagi setelah selesai atau pantau lewat watch.`, busy: busy.lock })
        return
      }
      Promise.resolve()
        .then(() => startRun())
        .then(result => json(202, { ok: true, ...result }))
        .catch(err => json(500, { ok: false, error: String(err?.message || err).slice(0, 300) }))
      return
    }
    if (url.startsWith('/api/start')) { json(405, { ok: false, error: 'method not allowed' }); return }
    res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found')
  })
}
