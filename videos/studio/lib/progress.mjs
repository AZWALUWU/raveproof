// Live progress store for the studio: state/progress.json (main run) + state/tick-progress.json (posting tick).
// Consumers: cli watch, cli dashboard, and any tool reading the JSON files.
import path from 'node:path'
import { STATE_DIR, readJson, writeJson } from './util.mjs'

export const PROGRESS_FILE = path.join(STATE_DIR, 'progress.json')
export const TICK_FILE = path.join(STATE_DIR, 'tick-progress.json')
const pFile = () => process.env.STUDIO_PROGRESS_FILE || PROGRESS_FILE
const MAX_EVENTS = 40

const EMPTY_TICK = { status: 'idle', startedAt: null, finishedAt: null, processed: 0, total: 0, current: null, message: '', lastResult: null }

export function readProgress(file = pFile()) {
  try {
    const p = readJson(file, null)
    if (!p || typeof p !== 'object') return null
    return { stages: [], jobs: {}, recentEvents: [], overall: { percent: 0 }, ...p }
  } catch {
    return null
  }
}

const tFile = () => process.env.STUDIO_TICK_FILE || TICK_FILE
export function readTickProgress(file = tFile()) {
  try { return { ...EMPTY_TICK, ...(readJson(file, {}) || {}) } } catch { return { ...EMPTY_TICK } }
}

export function readAllProgress(progressFile = pFile(), tickFile = tFile()) {
  return { run: readProgress(progressFile), tick: readTickProgress(tickFile), readAt: new Date().toISOString() }
}

function mutate(fn) {
  const p = readProgress()
  if (!p || p.status !== 'running') return null
  fn(p)
  recalc(p)
  p.updatedAt = new Date().toISOString()
  writeJson(pFile(), p)
  return p
}

function recalc(p) {
  const stages = p.stages || []
  const done = stages.filter(s => s.status === 'done' || s.status === 'skipped').length
  const running = stages.find(s => s.status === 'running')
  const total = stages.length || 1
  let pct = ((done + (running ? (running.percent || 0) / 100 : 0)) / total) * 100
  if (p.status === 'done') pct = 100
  p.overall = { percent: Math.round(Math.max(0, Math.min(100, pct))), doneStages: done, totalStages: stages.length }
  if (running) p.current = { stage: running.id, label: running.label, percent: running.percent || 0, detail: running.detail || '' }
  else if (p.status !== 'done') p.current = null
}

function pushEventTo(p, message, meta = {}) {
  const event = { at: new Date().toISOString(), message: String(message).slice(0, 300), ...meta }
  p.recentEvents = [...(p.recentEvents || []), event].slice(-MAX_EVENTS)
  return event
}

export function initRun({ command, stages = [] }) {
  const now = new Date().toISOString()
  const p = {
    runId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    pid: process.pid,
    command,
    status: 'running',
    startedAt: now,
    finishedAt: null,
    updatedAt: now,
    current: null,
    overall: { percent: 0, doneStages: 0, totalStages: stages.length },
    stages: stages.map(s => ({ id: s.id, label: s.label || s.id, weight: s.weight || 1, status: 'pending', percent: 0, detail: '', startedAt: null, finishedAt: null })),
    jobs: {},
    recentEvents: [],
  }
  pushEventTo(p, `run mulai: ${command}`, { stage: 'run', percent: 0 })
  writeJson(pFile(), p)
  return p
}

// Update a stage only when it exists in the active run; safe no-op otherwise (tests, standalone helpers).
export function stage(id, patch = {}, event = null) {
  return mutate(p => {
    const s = (p.stages || []).find(x => x.id === id)
    if (!s) return
    if (patch.status === 'running' && s.status !== 'running') {
      s.startedAt = s.startedAt || new Date().toISOString()
      for (const other of p.stages) if (other.status === 'pending' && other !== s && p.stages.indexOf(other) < p.stages.indexOf(s)) { other.status = 'skipped'; other.percent = 100 }
      pushEventTo(p, `mulai: ${s.label}`, { stage: id })
    }
    if (patch.percent !== undefined) s.percent = Math.max(s.status === 'done' ? 100 : 0, Math.min(100, Math.round(patch.percent)))
    if (patch.detail !== undefined) s.detail = String(patch.detail).slice(0, 200)
    if (patch.label !== undefined) s.label = patch.label
    if (patch.status) {
      s.status = patch.status
      if (patch.status === 'running') s.startedAt = s.startedAt || new Date().toISOString()
      if (patch.status === 'done' || patch.status === 'failed' || patch.status === 'skipped') {
        s.finishedAt = new Date().toISOString()
        if (patch.status === 'done') { s.percent = 100; pushEventTo(p, `selesai: ${s.label}`, { stage: id }) }
        if (patch.status === 'failed') pushEventTo(p, `gagal: ${s.label}${s.detail ? ' — ' + s.detail : ''}`, { stage: id })
      }
    }
    if (event) pushEventTo(p, event, { stage: id, percent: s.percent })
  })
}

export function startJob({ id, type, label, stageId = null, jobIndex = 0, jobTotal = 0 }) {
  return mutate(p => {
    p.jobs[id] = { id, type: type || 'video', label: label || id, status: 'running', percent: 0, detail: '', stageId, jobIndex, jobTotal, startedAt: new Date().toISOString(), updatedAt: new Date().toISOString(), finishedAt: null }
  })
}

export function updateJob(id, patch = {}, event = null) {
  return mutate(p => {
    const j = p.jobs[id] || (p.jobs[id] = { id, type: 'job', label: id, status: 'running', percent: 0, detail: '', stageId: null, jobIndex: 0, jobTotal: 0, startedAt: new Date().toISOString() })
    if (patch.label !== undefined) j.label = String(patch.label).slice(0, 140)
    if (patch.percent !== undefined) j.percent = Math.max(0, Math.min(100, Math.round(patch.percent)))
    if (patch.detail !== undefined) j.detail = String(patch.detail).slice(0, 200)
    if (patch.status) j.status = patch.status
    j.updatedAt = new Date().toISOString()
    if (patch.status === 'done' || patch.status === 'failed') j.finishedAt = new Date().toISOString()
    // Keep the owning stage bar moving while its current job renders.
    if (j.stageId && j.jobTotal > 0) {
      const s = (p.stages || []).find(x => x.id === j.stageId)
      if (s && s.status === 'running') {
        const doneBefore = j.status === 'done' ? j.jobIndex + 1 : j.jobIndex + (j.status === 'failed' ? 1 : j.percent / 100)
        s.percent = Math.round(Math.max(0, Math.min(100, (doneBefore / j.jobTotal) * 100)))
        s.detail = `${j.status === 'failed' ? j.jobIndex + 1 : j.jobIndex}/${j.jobTotal} selesai · ${j.detail || j.label}`
      }
    }
    if (event) pushEventTo(p, event, { jobId: id })
  })
}

export function finishRun(status = 'done', detail = '') {
  const p = readProgress()
  if (!p) return null
  p.status = status
  p.finishedAt = new Date().toISOString()
  p.updatedAt = p.finishedAt
  if (status === 'done') {
    for (const s of p.stages || []) if (s.status !== 'failed' && s.status !== 'skipped') { s.status = 'done'; s.percent = 100; s.finishedAt = s.finishedAt || p.finishedAt }
    p.overall = { percent: 100, doneStages: (p.stages || []).filter(s => s.status === 'done').length, totalStages: (p.stages || []).length }
    p.current = null
  }
  const failedStage = (p.stages || []).find(s => s.status === 'failed')
  if (failedStage) p.current = { stage: failedStage.id, label: failedStage.label, percent: failedStage.percent || 0, detail: failedStage.detail || '' }
  pushEventTo(p, detail || (status === 'done' ? 'run selesai' : status === 'failed' ? 'run gagal' : `run ${status}`), { stage: 'run', percent: p.overall?.percent })
  writeJson(pFile(), p)
  return p
}

export function pushEvent(message, meta = {}) {
  return mutate(p => { pushEventTo(p, message, meta) })
}

export function updateTickProgress(patch = {}, file = tFile()) {
  const cur = readTickProgress(file)
  const next = { ...cur, ...patch, updatedAt: new Date().toISOString() }
  if (patch.status === 'running' && cur.status !== 'running') next.startedAt = next.updatedAt
  writeJson(file, next)
  return next
}

export function resetProgress() {
  // Used by tests/tools that need a clean slate; normal runs call initRun.
  try { writeJson(pFile(), { status: 'idle', command: null, stages: [], jobs: {}, recentEvents: [], overall: { percent: 0 } }) } catch {}
}
