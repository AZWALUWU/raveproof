// Failure recovery for studio jobs: retry, log the error, ask the OpenCode fixer agent, then retry again.
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { LOGS_DIR, loadConfig, log, slugify } from './util.mjs'
import { askAI } from './ai.mjs'

export async function withAutofix(label, fn, { attempts = 2, context = '', cfg = loadConfig(), onRetry = null } = {}) {
  let lastError
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn(attempt)
    } catch (err) {
      lastError = err
      const errorText = String(err?.stack || err?.message || err)
      const record = { at: new Date().toISOString(), label, attempt, attempts, error: errorText, context }
      mkdirSync(LOGS_DIR, { recursive: true })
      const file = path.join(LOGS_DIR, `fix-${slugify(label)}-${Date.now()}.json`)
      writeFileSync(file, JSON.stringify(record, null, 2))
      log('job.failed', { label, attempt, error: errorText.split('\n')[0], log: path.relative(process.cwd(), file) })
      if (attempt >= attempts) break
      if (onRetry) { try { await onRetry(err, attempt) } catch {} }
      const repaired = await requestFix(record, cfg)
      record.fixer = repaired
      writeFileSync(file, JSON.stringify(record, null, 2))
      log('job.fixer', { label, attempt, called: repaired?.called ?? false, note: repaired?.note || '' })
    }
  }
  throw lastError
}

async function requestFix(record, cfg) {
  if (!cfg.ai?.enabled) return { called: false, note: 'ai disabled' }
  const prompt = [
    'You are the Raveproof studio fixer. A job in videos/studio just failed.',
    'Diagnose the error from the log below and fix the root cause in the repo.',
    'Only edit files under videos/studio/ (or videos/tools/ if the renderer itself is broken).',
    'Never edit videos/studio/config.json credentials/secrets, never delete user content, never run destructive commands.',
    'After fixing, reply with one short sentence describing what you changed.',
    '',
    `Job: ${record.label} (attempt ${record.attempt})`,
    `Error:\n${record.error.slice(0, 2500)}`,
    `Context:\n${String(record.context || '').slice(0, 3500)}`,
  ].join('\n')
  try {
    const out = await askAI(prompt, { cfg, timeoutMs: cfg.ai?.fixTimeoutMs ?? 120000 })
    if (!out) return { called: false, note: 'AI unavailable (opencode run failed)' }
    return { called: true, note: out.slice(0, 800) }
  } catch (err) {
    return { called: false, note: String(err?.message || err).slice(0, 300) }
  }
}
