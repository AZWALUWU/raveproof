#!/usr/bin/env node
// Marketing QA: validates data files, checks cross-references + rendered assets, and scans publishable copy for banned claims.
// Usage: node marketing/tools/qa.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { dirname, join, resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..', '..')
const m = (...p) => join(root, 'marketing', ...p)
const errors = []
const warns = []
const fail = (msg) => errors.push(msg)
const warn = (msg) => warns.push(msg)
const read = p => readFileSync(p, 'utf8')
const json = (name, rel) => { try { return JSON.parse(read(m(rel))) } catch (e) { fail(`${name}: invalid JSON — ${e.message}`); return null } }

const social = json('social', 'data/social.json')
const emails = json('emails', 'data/emails.json')
const videos = json('videos', 'data/videos.json')
const cards = json('cards', 'data/cards.json')
const calendar = json('calendar', 'data/calendar.json')
const launch = json('launch', 'data/launch.json')

// ---------- 1. Inventory + schema checks ----------
const STATUS = new Set(['idea', 'briefed', 'draft', 'edited', 'proofed', 'visual', 'scheduled', 'published', 'repurposed', 'measured', 'killed'])
const socialIds = new Set()
if (social) {
  const required = ['id', 'platform', 'format', 'pillar', 'funnel', 'hook', 'body', 'cta', 'status']
  const platforms = {}
  for (const s of social) {
    for (const k of required) if (s[k] === undefined || s[k] === null || s[k] === '') fail(`social/${s.id || '?'}: missing ${k}`)
    if (socialIds.has(s.id)) fail(`social: duplicate id ${s.id}`)
    socialIds.add(s.id)
    if (!STATUS.has(s.status)) fail(`social/${s.id}: bad status ${s.status}`)
    if (s.status === 'published') warn(`social/${s.id}: marked published — ensure a human really published it`)
    platforms[s.platform] = (platforms[s.platform] || 0) + 1
    if (s.card && cards && !cards.some(c => c.id === s.card)) fail(`social/${s.id}: card ${s.card} not in cards.json`)
    const cardAlt = s.card && cards ? (cards.find(c => c.id === s.card) || {}).alt : ''
    if (s.card && !s.alt && !cardAlt) warn(`social/${s.id}: card ${s.card} has neither its own nor a card alt text`)
  }
  console.log(`social items: ${social.length} — ${Object.entries(platforms).map(([k, v]) => `${k} ${v}`).join(', ')}`)
}

if (emails) {
  const seqs = {}
  for (const e of emails) {
    for (const k of ['id', 'sequence', 'step', 'audience', 'goal', 'subject', 'preheader', 'body', 'cta_label', 'status']) if (e[k] === undefined || e[k] === '') fail(`emails/${e.id || '?'}: missing ${k}`)
    const ph = ['{{unsubscribe_url}}', '[Company address]']
    // transactional welcome emails still need an unsubscribe/opt-out line in the body (pattern from welcome-beta)
    if (!e.body.includes('{{unsubscribe_url}}')) fail(`emails/${e.id}: missing {{unsubscribe_url}} placeholder in body`)
    if (!e.body.includes('[Company address]') && e.id !== 'ln-02') warn(`emails/${e.id}: no [Company address] placeholder`)
    if (e.subject.length > 60) warn(`emails/${e.id}: subject ${e.subject.length} chars (>60)`)
    seqs[e.sequence] = (seqs[e.sequence] || 0) + 1
  }
  console.log(`emails: ${emails.length} across ${Object.keys(seqs).length} sequences — ${Object.entries(seqs).map(([k, v]) => `${k} ${v}`).join(', ')}`)
}

if (videos) {
  for (const v of videos) {
    for (const k of ['id', 'title', 'platform', 'aspect', 'duration_s', 'hook', 'shots', 'cta', 'assets_needed', 'status']) if (v[k] === undefined || v[k] === '') fail(`videos/${v.id || '?'}: missing ${k}`)
    if (!Array.isArray(v.shots) || v.shots.length < (v.format === 'short-reuse' ? 1 : 3)) fail(`videos/${v.id}: need at least 3 shots (or 1 for a reuse entry)`)
    for (const s of v.shots || []) for (const k of ['t', 'vo', 'screen', 'visual']) if (!s[k]) fail(`videos/${v.id}: shot missing ${k}`)
  }
  console.log(`video scripts: ${videos.length}`)
}

const SIZES = { landscape: [1200, 675], portrait: [1080, 1350], square: [1080, 1080], og: [1200, 630], ph: [1270, 760] }
const pngSize = p => { const b = readFileSync(p); return [b.readUInt32BE(16), b.readUInt32BE(20)] }
if (cards) {
  let missing = 0
  const carouselCaption = id => (cards.find(c => c.carousel && c.carousel.id === id && c.caption) || {}).caption
  for (const c of cards) {
    for (const k of ['id', 'kind', 'format', 'alt']) if (!c[k]) fail(`cards/${c.id || '?'}: missing ${k}`)
    // carousel slides share the caption of the first slide that defines one
    if (!c.caption && !(c.carousel && carouselCaption(c.carousel.id))) fail(`cards/${c.id || '?'}: missing caption`)
    if (!SIZES[c.format]) fail(`cards/${c.id}: unknown format ${c.format}`)
    const png = m('assets', 'social', `${c.id}.png`)
    if (!existsSync(png)) { missing++; warn(`cards/${c.id}: PNG not rendered yet (run render-cards.mjs)`); continue }
    const [w, h] = pngSize(png)
    if (SIZES[c.format] && (w !== SIZES[c.format][0] || h !== SIZES[c.format][1])) fail(`cards/${c.id}: PNG ${w}x${h} != expected ${SIZES[c.format].join('x')}`)
  }
  console.log(`cards: ${cards.length} definitions, ${cards.length - missing} rendered PNGs in marketing/assets/social`)
}

if (calendar) {
  const weeks = calendar.weeks || []
  if (weeks.length !== 13) fail(`calendar: expected 13 weeks, got ${weeks.length}`)
  let refs = 0
  for (const w of weeks) {
    for (const k of ['week', 'start', 'end', 'pillar', 'theme', 'items']) if (!w[k]) fail(`calendar/W${w.week}: missing ${k}`)
    for (const it of w.items || []) {
      if (!it.day || !it.channel || !it.title || !it.status) fail(`calendar/W${w.week}: incomplete item ${JSON.stringify(it)}`)
      const knownPlanned = new Set(['planned', 'optional', 'ready', 'ready-existing-render'])
      if (it.ref && socialIds.size && it.channel !== 'Email' && it.channel !== 'Launch' && it.channel !== 'Blog' && it.channel !== 'Video' && it.channel !== 'Community' && it.channel !== 'Outreach' && it.channel !== 'Brief' && it.channel !== 'Review' && it.channel !== 'Newsletter') {
        if (!socialIds.has(it.ref) && !knownPlanned.has(it.status)) fail(`calendar/W${w.week}: ref ${it.ref} not found in social.json`)
        if (socialIds.has(it.ref)) refs++
      }
    }
    if (w.pillarDraft && !existsSync(join(root, w.pillarDraft))) fail(`calendar/W${w.week}: pillarDraft missing on disk: ${w.pillarDraft}`)
  }
  const start = new Date(weeks[0].start), end = new Date(weeks[weeks.length - 1].end)
  const days = Math.round((end - start) / 86400000) + 1
  if (days !== 91) warn(`calendar span is ${days} days (expected 91)`)
  console.log(`calendar: ${weeks.length} weeks, ${weeks.reduce((n, w) => n + w.items.length, 0)} items, ${refs} items linked to written social assets`)
}

if (launch) {
  if (!launch.platforms || launch.platforms.length < 5) fail('launch.json: platforms list too small')
  console.log(`launch.json: ${launch.platforms.length} platforms, anchor ${launch.meta.anchorLaunch}, results status "${launch.results.status}"`)
}

// ---------- 2. Publishable copy banned-claims scan ----------
const patterns = [
  ['free forever', /free forever/i],
  ['trusted-by count', /trusted by (\d|thousands|hundreds|over)/i],
  ['invented user count', /\b\d[\d,]*\s*\+\s*(customers|businesses|brands|users|teams|companies|makers)\b/i],
  ['GDPR/CCPA compliance claim', /\b(gdpr|ccpa)[- ]compliant\b/i],
  ['unlimited plan claim', /\bunlimited\s+(walls?|forms?|testimonials?|videos?|embeds?)\b/i],
  ['security superlative', /\b(unhackable|100%\s+secure|bank-level security|military-grade security)\b/i],
  ['script size claim', /\bunder\s+\d+\s*(kb|kib|k)\b/i],
  ['guaranteed outcome', /\bguaranteed\s+(results?|conversions?|sales|revenue|growth)\b/i],
  ['multiplier promise', /\b(double|triple|10x|10×|5x|2x)\s+(your\s+)?(sales|conversions|revenue|traffic|signups)\b/i],
  ['replacement claim', /\breplaces?\s+(trustpilot|google reviews|senja|testimonial\.to|famewall)\b/i],
  ['billing date promise', /\bbilling\s+(opens|launches|starts)\s+on\b/i],
  ['no-cookies-anywhere claim', /\bno cookies anywhere\b/i],
  ['AI-written reviews claim', /\b(ai[- ]generated testimonials|write reviews for you)\b/i]
]
const negation = /\b(no|not|never|don'?t|doesn'?t|isn'?t|without|avoid|avoiding|rather than|is not|are not|fake|banned|do not|won't|will not|refuse)\b[^.!?\n]{0,40}$/i
const scanFiles = []
const walk = dir => {
  if (!existsSync(dir)) return
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(md|json)$/.test(f)) scanFiles.push(p)
  }
}
walk(m('content'))
for (const d of ['social.json', 'emails.json', 'videos.json', 'cards.json', 'calendar.json']) scanFiles.push(m('data', d))
scanFiles.push(join(root, 'public', 'tools', 'testimonial-questions', 'index.html'))

let hits = 0
for (const file of scanFiles) {
  const text = read(file)
  const lines = text.split(/\r?\n/)
  lines.forEach((line, i) => {
    for (const [name, re] of patterns) {
      const match = re.exec(line)
      if (!match) continue
      const before = line.slice(Math.max(0, match.index - 70), match.index)
      if (negation.test(before)) continue
      hits++
      fail(`banned-claim [${name}] ${['public/tools/testimonial-questions/index.html'].some(p => file.endsWith(p)) ? 'public/tools/testimonial-questions/index.html' : relative(root, file)}:${i + 1}: ...${line.slice(Math.max(0, match.index - 40), match.index + match[0].length + 40).trim()}...`)
    }
  })
}
console.log(`claims scan: ${scanFiles.length} publishable files, ${hits} unflagged suspicious phrases`)

// ---------- 3. Local asset references in markdown/content ----------
let refsChecked = 0
const checkRefs = dir => {
  if (!existsSync(dir)) return
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) { checkRefs(p); continue }
    if (!f.endsWith('.md')) continue
    const text = read(p)
    for (const mt of text.matchAll(/`((?:marketing|videos|docs|public|shared|worker|src)\/[A-Za-z0-9_./-]+)`/g)) {
      const rel = mt[1].replace(/[.,;:)]+$/, '')
      refsChecked++
      if (!existsSync(join(root, rel))) fail(`missing local path in ${relative(root, p)}: ${rel}`)
    }
  }
}
checkRefs(m('content'))
checkRefs(m('strategy'))
checkRefs(m('research'))
console.log(`local path references checked: ${refsChecked}`)

// ---------- 4. Agents roster ----------
const agentDir = join(root, '.opencode', 'agents')
if (existsSync(agentDir)) {
  const agents = readdirSync(agentDir).filter(f => f.endsWith('.md'))
  console.log(`opencode agents: ${agents.length} (${agents.map(f => f.replace(/\.md$/, '')).join(', ')})`)
  const cmds = existsSync(join(root, '.opencode', 'commands')) ? readdirSync(join(root, '.opencode', 'commands')).filter(f => f.endsWith('.md')).length : 0
  const skillsDir = join(root, '.opencode', 'skills')
  const skills = existsSync(skillsDir) ? readdirSync(skillsDir).filter(d => existsSync(join(skillsDir, d, 'SKILL.md'))).length : 0
  console.log(`opencode commands: ${cmds}, skills: ${skills}`)
} else fail('missing .opencode/agents')

// ---------- 5. Report ----------
if (warns.length) { console.log(`\nWarnings (${warns.length}):`); for (const w of warns) console.log('  ~ ' + w) }
if (errors.length) { console.error(`\nFAILED (${errors.length}):`); for (const e of errors) console.error('  x ' + e); process.exit(1) }
console.log('\nMarketing QA passed.')
