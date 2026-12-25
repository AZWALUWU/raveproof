// Shared helpers for the Raveproof content studio (videos/studio).
import { readFileSync, writeFileSync, mkdirSync, existsSync, appendFileSync, renameSync } from 'node:fs'
import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const STUDIO_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const REPO_DIR = path.resolve(STUDIO_DIR, '..', '..')
export const STATE_DIR = path.join(STUDIO_DIR, 'state')
export const LOGS_DIR = path.join(STUDIO_DIR, 'logs')
export const WORK_DIR = path.join(STUDIO_DIR, 'work')
export const OUTPUT_DIR = path.join(STUDIO_DIR, 'output')
export const DRAFT_DIR = path.join(STUDIO_DIR, 'blog')

export function loadConfig(dir = STUDIO_DIR) {
  return JSON.parse(readFileSync(path.join(dir, 'config.json'), 'utf8'))
}

export function readJson(file, fallback) {
  if (!existsSync(file)) return fallback
  return JSON.parse(readFileSync(file, 'utf8'))
}

export function writeJson(file, data) {
  mkdirSync(path.dirname(file), { recursive: true })
  const tmp = file + '.tmp'
  writeFileSync(tmp, JSON.stringify(data, null, 2))
  renameSync(tmp, file)
}

export function appendJsonl(file, obj) {
  mkdirSync(path.dirname(file), { recursive: true })
  appendFileSync(file, JSON.stringify(obj) + '\n')
}

export function log(event, data = {}) {
  const line = JSON.stringify({ at: new Date().toISOString(), event, ...data })
  console.log(line)
  try {
    mkdirSync(LOGS_DIR, { recursive: true })
    appendFileSync(path.join(LOGS_DIR, 'studio.log'), line + '\n')
  } catch {}
  return line
}

export function slugify(value) {
  return String(value).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70)
}

export function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

export function truncate(value, max) {
  const s = String(value)
  return s.length <= max ? s : s.slice(0, max - 1).trimEnd() + '…'
}

export function words(text) {
  return (String(text).match(/[A-Za-z0-9’'-]+/g) || []).length
}

// Offset-aware date helpers. The studio treats the configured offset as its wall clock.
export function offsetMinutes(offset = '+07:00') {
  const m = /^([+-])(\d{2}):(\d{2})$/.exec(offset)
  if (!m) throw new Error('bad timezone offset: ' + offset)
  return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3]))
}

export function dateKeyAt(date = new Date(), offset = '+07:00') {
  return new Date(date.getTime() + offsetMinutes(offset) * 60000).toISOString().slice(0, 10)
}

export function isoAt(dateKey, minutesFromMidnight, offset = '+07:00') {
  const total = Math.round(minutesFromMidnight)
  const hh = String(Math.floor(total / 60)).padStart(2, '0')
  const mm = String(total % 60).padStart(2, '0')
  return `${dateKey}T${hh}:${mm}:00${offset}`
}

export function isoAtMs(ms, offset = '+07:00') {
  const shifted = new Date(ms + offsetMinutes(offset) * 60000).toISOString()
  return shifted.slice(0, 19) + offset
}

export function addDays(dateKey, days) {
  const d = new Date(dateKey + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function dayNumber(dateKey) {
  return Math.floor(Date.parse(dateKey + 'T00:00:00Z') / 86400000)
}

export function run(cmd, args, { cwd = REPO_DIR, timeoutMs = 0, env = process.env, quiet = false, onStdout = null, onStderr = null } = {}) {
  return new Promise(resolve => {
    const childEnv = { ...env }
    if (cmd === 'opencode') childEnv.OPENCODE_DISABLE_UPDATE_CHECK = '1'
    const child = spawn(cmd, args, { cwd, env: childEnv, windowsHide: true, shell: process.platform === 'win32' && /\.(cmd|bat)$/i.test(cmd) })
    let stdout = '', stderr = '', timedOut = false
    const timer = timeoutMs > 0 ? setTimeout(() => {
      timedOut = true
      try { child.kill('SIGKILL') } catch {}
    }, timeoutMs) : null
    child.stdout?.on('data', d => { stdout += d; if (onStdout) try { onStdout(String(d)) } catch {}; if (!quiet) process.stdout.write(d) })
    child.stderr?.on('data', d => { stderr += d; if (onStderr) try { onStderr(String(d)) } catch {} })
    child.on('error', err => {
      if (timer) clearTimeout(timer)
      resolve({ code: -1, stdout, stderr: stderr + '\n' + err.message, timedOut })
    })
    child.on('close', code => {
      if (timer) clearTimeout(timer)
      resolve({ code: timedOut ? -2 : (code ?? -1), stdout, stderr, timedOut })
    })
  })
}
