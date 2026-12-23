#!/usr/bin/env node
// Sync Raveproof's marketing OpenCode agents/commands/skills into the parent workspace so they are
// discoverable when OpenCode is started from C:\Users\azafi\projects instead of the repo root.
// Idempotent: overwrites only same-named files; never deletes anything else in the target.
// Usage: node marketing/tools/install-agents.mjs [--target <dir>]
import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repo = resolve(here, '..', '..')
const src = join(repo, '.opencode')
let targetRoot = resolve(repo, '..', '.opencode')
const ti = process.argv.indexOf('--target')
if (ti >= 0 && process.argv[ti + 1]) targetRoot = resolve(process.argv[ti + 1])
const folders = ['agents', 'commands', 'skills']

if (!existsSync(src)) { console.error(`No .opencode found at ${src}`); process.exit(1) }
if (resolve(targetRoot) === resolve(src)) { console.error('Target equals source; run from the parent workspace instead.'); process.exit(1) }

let copied = 0
for (const folder of folders) {
  const from = join(src, folder)
  if (!existsSync(from)) continue
  const to = join(targetRoot, folder)
  mkdirSync(to, { recursive: true })
  for (const name of readdirSync(from)) {
    cpSync(join(from, name), join(to, name), { recursive: true, force: true })
    copied++
  }
}
const count = (folder, ext) => {
  const dir = join(targetRoot, folder); if (!existsSync(dir)) return 0
  let n = 0
  const walk = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (!ext || p.endsWith(ext)) n++ } }
  walk(dir); return n
}
console.log(`Synced ${copied} entries from ${src} -> ${targetRoot}`)
console.log(`Target now has ${count('agents', '.md')} agents, ${count('commands', '.md')} commands, ${count('skills', 'SKILL.md')} skills.`)
console.log('These are copies: after editing the Raveproof .opencode files, re-run this script. Start OpenCode in the repo root to use the originals directly.')
