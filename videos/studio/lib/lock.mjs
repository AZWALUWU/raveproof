// Single-instance locks for the studio. A live run is never interrupted or overwritten by a new invocation:
// the first process keeps the lock until it finishes; a stale lock (dead PID / old heartbeat) can be recovered.
import { openSync, writeSync, closeSync, readFileSync, unlinkSync, existsSync } from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { STATE_DIR, readJson, writeJson, log } from './util.mjs'

const HEARTBEAT_MS = 5000
const STALE_HEARTBEAT_MS = 10 * 60 * 1000

const mainLockPath = () => process.env.STUDIO_MAIN_LOCK || path.join(STATE_DIR, 'studio.lock')
const tickLockPath = () => process.env.STUDIO_TICK_LOCK || path.join(STATE_DIR, 'tick.lock')

function pidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false
  try { process.kill(pid, 0); return true } catch (err) { return err?.code === 'EPERM' }
}

export function lockState(file) {
  let lock = null
  try { lock = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null } catch { lock = null }
  if (!lock) return { active: false, lock: null, stale: false }
  const heartbeatAge = Date.now() - (Date.parse(lock.heartbeatAt || lock.startedAt || '') || 0)
  const alive = pidAlive(lock.pid)
  const active = alive && heartbeatAge < STALE_HEARTBEAT_MS
  return { active, lock, stale: !active, heartbeatAge }
}

export function mainLockState() { return lockState(mainLockPath()) }
export function tickLockState() { return lockState(tickLockPath()) }

function removeIfToken(file, token) {
  try {
    const cur = JSON.parse(readFileSync(file, 'utf8'))
    if (cur?.token === token) unlinkSync(file)
  } catch {}
}

function writeLockAtomic(file, lock) {
  // O_EXCL create guarantees only one process wins a fresh lock.
  let fd
  try {
    fd = openSync(file, 'wx')
  } catch (err) {
    if (err?.code === 'EEXIST') return false
    throw err
  }
  try { writeSync(fd, JSON.stringify(lock, null, 2)) } finally { closeSync(fd) }
  return true
}

export function acquireMainLock(command = 'run', { file = mainLockPath(), keepAlive = true } = {}) {
  let recovered = null
  for (let attempt = 0; attempt < 3; attempt++) {
    const prev = lockState(file)
    if (prev.active) return { ok: false, busy: prev.lock, file }
    if (prev.lock) {
      recovered = prev.lock
      removeIfToken(file, prev.lock.token)
    }
    const token = crypto.randomBytes(8).toString('hex')
    const now = new Date().toISOString()
    const lock = {
      token, pid: process.pid, command, runId: `${Date.now()}-${token.slice(0, 5)}`,
      startedAt: now, heartbeatAt: now,
    }
    if (writeLockAtomic(file, lock)) {
      let timer = null
      if (keepAlive) {
        timer = setInterval(() => {
          try {
            const cur = readJson(file, null)
            if (cur?.token === token) writeJson(file, { ...cur, heartbeatAt: new Date().toISOString() })
          } catch {}
        }, HEARTBEAT_MS)
        timer.unref?.()
      }
      const handle = { ok: true, lock, recovered, file }
      handle.release = () => {
        if (timer) clearInterval(timer)
        removeIfToken(file, token)
      }
      process.once('exit', () => { try { handle.release() } catch {} })
      if (recovered) log('lock.recovered', { previousRunId: recovered.runId, previousPid: recovered.pid, previousCommand: recovered.command, newRunId: lock.runId })
      return handle
    }
    // Someone else created the lock between our read and write; re-evaluate.
    if (attempt === 2) {
      const cur = lockState(file)
      if (cur.active) return { ok: false, busy: cur.lock, file }
    }
  }
  return { ok: false, busy: lockState(file).lock || null, file }
}

export function acquireTickLock() {
  const file = tickLockPath()
  const prev = lockState(file)
  if (prev.active) return { ok: false, busy: prev.lock, file }
  if (prev.lock) removeIfToken(file, prev.lock.token)
  const token = crypto.randomBytes(6).toString('hex')
  const now = new Date().toISOString()
  const lock = { token, pid: process.pid, command: 'tick', runId: `tick-${Date.now()}-${token.slice(0, 4)}`, startedAt: now, heartbeatAt: now }
  if (!writeLockAtomic(file, lock)) return { ok: false, busy: lockState(file).lock, file }
  const handle = { ok: true, lock, file }
  handle.release = () => removeIfToken(file, token)
  process.once('exit', () => { try { handle.release() } catch {} })
  return handle
}

export function describeLock(lock) {
  if (!lock) return ''
  return `${lock.command || 'run'} ${lock.runId || ''} (pid ${lock.pid}, mulai ${lock.startedAt || '-'})`
}
