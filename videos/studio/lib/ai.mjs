// Optional AI text generation through the OpenCode CLI, with graceful fallback.
// The pipeline never depends on AI being reachable: callers catch null/failure and use their deterministic bank.
import { run, loadConfig, log } from './util.mjs'

let unavailable = false

export async function askAI(prompt, { timeoutMs, cfg = loadConfig(), agent = null } = {}) {
  if (!cfg.ai?.enabled || process.env.STUDIO_NO_AI === '1' || unavailable) return null
  const cmd = cfg.ai.command || 'opencode'
  const args = ['run', '--archived', '--auto']
  if (agent && /^[a-z0-9-]+$/.test(agent)) args.push('--agent', agent)
  args.push(prompt)
  const res = await run(cmd, args, { timeoutMs: timeoutMs ?? cfg.ai.timeoutMs ?? 60000, quiet: true })
  if (res.code !== 0) {
    unavailable = true
    log('ai.unavailable', { code: res.code, timedOut: res.timedOut, error: (res.stderr || '').slice(-300) })
    return null
  }
  return res.stdout.trim()
}

export function extractJson(text) {
  if (!text) return null
  const candidates = []
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text)
  if (fenced) candidates.push(fenced[1])
  const first = text.indexOf('{'), last = text.lastIndexOf('}')
  if (first !== -1 && last > first) candidates.push(text.slice(first, last + 1))
  for (const c of candidates) {
    try { return JSON.parse(c.trim()) } catch {}
  }
  return null
}

export async function askJson(prompt, opts = {}) {
  const text = await askAI(prompt, opts)
  if (!text) return null
  const data = extractJson(text)
  if (!data) {
    log('ai.badJson', { preview: text.slice(0, 200) })
    return null
  }
  return data
}

export function resetAI() { unavailable = false }
