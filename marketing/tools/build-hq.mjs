#!/usr/bin/env node
// Builds the self-contained Marketing HQ single-page dashboard into marketing/hq-site/index.html
// from marketing/data/*.json, marketing/hq/thumbs, and the OpenCode agent/skill/command definitions.
// Usage: node marketing/tools/build-hq.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, readdirSync, cpSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..', '..')
const M = (...p) => join(root, 'marketing', ...p)
const read = p => readFileSync(p, 'utf8')
const j = rel => JSON.parse(read(M(rel)))

const LIVE = 'https://raveproof.app-test2.workers.dev'
const REPO = 'https://github.com/AZWALUWU/raveproof'
const BLOB = `${REPO}/blob/master`

const social = j('data/social.json')
const emails = j('data/emails.json')
const videos = j('data/videos.json')
const cards = j('data/cards.json')
const calendar = j('data/calendar.json')
const launch = j('data/launch.json')

// ---------- blog & templates ----------
const parseFrontmatter = text => {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  const fm = {}
  if (!m) return fm
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z_]+):\s*(.*)$/)
    if (kv) fm[kv[1]] = kv[2].replace(/^["']|["']$/g, '')
  }
  return fm
}
const wordCount = text => text.replace(/^---[\s\S]*?---/, '').replace(/```[\s\S]*?```/g, ' ').replace(/[#>*`_\-\[\]()!|]/g, ' ').split(/\s+/).filter(Boolean).length

const blogFiles = [
  'testimonial-questions.md',
  'anatomy-of-a-great-testimonial.md',
  'how-to-ask-for-a-testimonial.md',
  'embed-testimonial-wall.md',
  'cookieless-testimonial-analytics.md',
  'agency-proof-kit.md',
  'local-business-testimonials.md',
]
const blog = blogFiles.map(f => {
  const text = read(M('content', 'blog', f))
  const fm = parseFrontmatter(text)
  const h1 = (text.match(/^#\s+(.+)$/m) || [])[1] || fm.title || f
  return { slug: fm.slug || f.replace(/\.md$/, ''), title: h1.trim(), description: fm.description || fm.meta_description || '', date: fm.date || '', pillar: fm.pillar || '', words: wordCount(text), status: fm.status || 'draft', file: `marketing/content/blog/${f}` }
})
const templateFiles = ['testimonial-request-scripts.md', 'testimonial-consent-checklist.md', 'proof-page-audit-checklist.md']
const templates = templateFiles.map(f => {
  const text = read(M('content', 'templates', f))
  const h1 = (text.match(/^#\s+(.+)$/m) || [])[1] || f
  const words = wordCount(text)
  return { title: h1.trim(), file: `marketing/content/templates/${f}`, words, desc: f.includes('consent') ? 'Permission, edits, consent log and red flags — practical, not legal advice.' : f.includes('audit') ? '10 checks, a scorecard and a 7-day fix plan for any testimonial page.' : '12 copy-paste asks for email, DM, SMS, video and in-person requests.' }
})

// ---------- team ----------
const TEAM_SPEC = [
  { group: 'Command', blurb: 'Sets the constraint, routes the work, owns the decisions log.', agents: [['marketing-director', 'Marketing Director', 'Decides what matters, routes specialists, runs the weekly loop and final QA.']] },
  { group: 'Strategy & insight', blurb: 'Positioning, research with receipts, and honest numbers.', agents: [
    ['brand-strategist', 'Brand Strategist', 'Keeps positioning, message house, naming and voice distinct and defensible.'],
    ['research-analyst', 'Research Analyst', 'Turns the open web into decisions — competitors, stats, listening, evidence tables.'],
    ['growth-analyst', 'Growth Analyst', 'Makes the funnel legible; designs experiments; reads small numbers honestly.']
  ] },
  { group: 'Content engine — the backbone', blurb: 'One pillar a week, atomised into 10–14 native pieces, gated before it ships.', agents: [
    ['content-director', 'Content Director', 'Editor-in-chief: calendar, briefs, assignments, repurposing waterfall and final QA.'],
    ['seo-strategist', 'SEO & AEO Strategist', 'Finds winnable long-tail demand and writes search-led briefs; no invented volumes.'],
    ['longform-writer', 'Longform Writer', 'Pillar articles, guides, newsletters — specific, useful, zero AI slop.'],
    ['social-writer', 'Social Writer', 'Platform-native posts, threads, carousels and captions for LinkedIn, X, IG, Threads.'],
    ['email-marketer', 'Email Marketer', 'Lifecycle, launch and newsletter emails with deliverability hygiene.'],
    ['video-scripter', 'Video Scripter', 'Short-form hooks, shot lists and screen-led scripts from real captures.'],
    ['visual-designer', 'Visual Designer', 'Renders deterministic, on-brand cards via the HTML studio; inspects every PNG.'],
    ['content-repurposer', 'Content Repurposer', 'Atomises one pillar into a sequenced multi-channel waterfall without copy-paste.'],
    ['community-manager', 'Community Manager', 'Founder-led replies, community-first posts, UGC consent log and escalation.']
  ] },
  { group: 'Growth & launch', blurb: 'Launch moments, honest conversion copy and partnerships that aren’t spam.', agents: [
    ['launch-manager', 'Launch Manager', 'Product Hunt, directories, Show HN and community runbooks — rules first.'],
    ['cro-copywriter', 'Conversion Copywriter', 'Landing, pricing, onboarding and in-app copy decks with ethical persuasion.'],
    ['partnerships-manager', 'Partnerships Manager', 'Value-first agency, creator and partner outreach with compliant trackers.']
  ] },
  { group: 'Quality gate', blurb: 'Nothing ships until copy is sharp and every claim is true.', agents: [
    ['brand-editor', 'Brand Editor', 'Last line edit for clarity, rhythm, voice, platform fit and anti-slop.'],
    ['proof-steward', 'Proof Steward', 'Truth and compliance gate; absolute veto on any unverified or fabricated proof.']
  ] },
]
const readAgent = id => {
  const text = read(join(root, '.opencode', 'agents', `${id}.md`))
  const fm = parseFrontmatter(text)
  return { mode: fm.mode || 'subagent', color: fm.color || '#FF6B8E', description: fm.description || '' }
}
const team = TEAM_SPEC.map(g => ({ group: g.group, blurb: g.blurb, agents: g.agents.map(([id, name, mission]) => ({ id, name, mission, ...readAgent(id), file: `.opencode/agents/${id}.md` })) }))

const skillsDir = join(root, '.opencode', 'skills')
const skills = readdirSync(skillsDir).filter(d => existsSync(join(skillsDir, d, 'SKILL.md'))).map(d => {
  const fm = parseFrontmatter(read(join(skillsDir, d, 'SKILL.md')))
  return { id: d, name: fm.name || d, description: fm.description || '', file: `.opencode/skills/${d}/SKILL.md` }
})
const commandsDir = join(root, '.opencode', 'commands')
const commands = readdirSync(commandsDir).filter(f => f.endsWith('.md')).map(f => {
  const fm = parseFrontmatter(read(join(commandsDir, f)))
  return { name: '/' + f.replace(/\.md$/, ''), description: fm.description || '', agent: fm.agent || '', file: `.opencode/commands/${f}` }
})

// ---------- research ----------
const research = [
  {
    id: 'competitors', title: 'Competitive landscape & market trends', file: 'marketing/research/raw/competitors.md', status: 'Final with gaps', confidence: '13 vendor pricing pages verified 23 Dec 2026; Testimonial.to via reader mirror; Trustmary flagged; G2/Capterra/Reddit blocked; Reviews.io Shopify review corpus verified.',
    covers: ['13 products benchmarked', 'Pricing & packaging landscape', 'FTC rule + BrightLocal 2026', '12 positioning wedges'],
    findings: [
      'Two games: testimonial-first tools (Senja, Testimonial.to, Famewall…) vs review platforms (Trustpilot, Reviews.io, Trustindex…) — Raveproof competes in the first.',
      'Everyone is bloating into an AI suite (AI writers, brand monitors, MCP, NPS). “Minus the bloat” is uncrowded.',
      'Meters multiply: per space (+$600/yr at Testimonial.to), seats/projects (Senja), views (EmbedSocial/Trustmary). Flat listed plans stand out.',
      'Raveproof’s 25-testimonial Free allowance is the largest verified in the testimonial-first set (rivals cap 10–15).',
      'BrightLocal 2026: 97% read reviews; 47% avoid businesses with <20 reviews; 74% only care about the last 3 months; 36% value photo/video; 65% wrote one when asked.',
      'FTC 16 CFR Part 465 (Aug 2024) targets fake/AI reviews, sentiment-conditioned incentives and suppression — approval-first is a tailwind. Never claim “FTC compliant”.'
    ]
  },
  {
    id: 'content-trends', title: 'Content engines 2026: teardowns, playbooks, hooks', file: 'marketing/research/raw/content-trends.md', status: 'Final', confidence: '12 teardown sites fetched; 50 hooks; 24 sources. Platform stats are observational/secondary (Buffer, Hootsuite) and change fast.',
    covers: ['12 SaaS teardowns', '12 channel playbooks', '50 hook patterns', '2026 visual direction'],
    findings: [
      'The strongest engines behave like media products: free tools + templates + comparisons + docs + changelogs + original artifacts feeding each other.',
      'Distribution is native-first: link cards/links can suppress reach; adapt each artifact to the room instead of pasting links everywhere.',
      'Top ranked moves: no-signup Testimonial Questions Generator, weekly fictional-demo teardown (“The Proof Lab”), request/consent swipe kit.',
      'Docs & engineering are marketing: embed guide, Shadow DOM note, analytics definitions, approval workflow.',
      'Visual direction: editorial calm + one loud signal — aubergine/cream, Fraunces + Inter, one coral gradient highlight; check contrast on cream.'
    ]
  },
  {
    id: 'launch-distribution', title: 'Zero-budget launch & distribution playbook', file: 'marketing/research/raw/launch-distribution.md', status: 'Final', confidence: 'Official help pages fetched 23 Dec 2026. Subreddit rules returned 403 (read manually). Vendor user counts are unaudited claims.',
    covers: ['Channel map + rules', '30-day plan (Dec 24 → Jan 22)', 'Copy templates', 'Risk register'],
    findings: [
      'Product Hunt is an anchor, not the plan: personal account, launch Wed 13 Jan 2027, ask for feedback — never upvotes.',
      'Win the free directories first (Uneed free queue, Startup Stash free application, Peerlist Launchpad, optionally Fazier/TinyLaunch if backlink OK). Skip BetaList (paid-only) and DevHunt (dev tools).',
      'Tally and Plausible spent months earning early users before launching. Launch after feedback, not before.',
      'Hacker News is optional: only with an instant, signup-free demo and a technical founder-written comment.',
      'Never drive-by post on Reddit or Indie Hackers; read each community’s live rules and participate genuinely first.',
      'The free embed credit is Raveproof’s long-term passive discovery loop — keep it.'
    ]
  },
  {
    id: 'audience-seo', title: 'Audience & search demand notes', file: 'marketing/research/raw/audience-seo.md', status: 'Partial synthesis', confidence: 'Synthesised after the research agent hit a usage limit. No keyword volumes or SERP positions collected — clusters are labelled hypotheses to validate.',
    covers: ['Buyer evidence (BrightLocal, FTC, Google)', 'JTBD/search clusters (hypotheses)', 'Persona language bank', 'Listening plan'],
    findings: [
      'Consumers are willing to write when asked (65%), care about recency (74% last 3 months) and want specifics — ask better, keep it fresh.',
      'Google (fetched 23 Dec 2026): SEO best practices still apply to generative AI search; llms.txt/special markup are not needed for Google; unique, non-commodity content wins.',
      'Raveproof has a workers.dev subdomain and no domain authority: favour long-tail job queries + product-led assets + free tool.',
      'No keyword volumes verified — replace hypotheses with Search Console data once pages are indexed.'
    ]
  }
]

// ---------- plan, context ----------
const plan = {
  constraint: 'Distribution and activation. Nobody knows Raveproof exists, and there is no real customer proof yet.',
  northStar: 'Activated workspaces per week — a workspace that has ≥1 approved testimonial AND a live wall (or embed). Billing is off; activation and waitlist intent are the real signals.',
  phases: [
    { name: 'Phase 1 · Days 0–30', theme: 'Foundation & first launch wave', points: ['Publish the Marketing OS + free Testimonial Questions Generator', 'Product Hunt (Jan 13) + Peerlist (Jan 11) + directory wave', 'Cadence: LinkedIn 3×/wk, X 2–3×/wk, IG 1–2×/wk, newsletter bi-weekly', 'Optional Show HN; 10+ genuine feedback conversations'], exit: '4 pillar assets, 20+ social items out, 1 launch with zero policy violations, 10 feedback conversations, baseline numbers recorded.' },
    { name: 'Phase 2 · Days 31–60', theme: 'Compound the winning seams', points: ['Pillars: Ask Better scripts, Embed & Privacy Guide, Agency Proof Kit', 'Weekly Proof Lab teardown (labelled fictional demo)', '10 value-first partner pitches → 2 co-produced assets', '2 use-case pages + 2 status-quo comparison pages; small podcast/AMA'], exit: '8+ long-form assets live, one channel with a 3-week trend, 2 partner assets, 5+ real interviews.' },
    { name: 'Phase 3 · Days 61–90', theme: 'Turn signal into repeatable acquisition', points: ['Kill the 2 weakest formats; double down on the top one', 'First real customer story with written consent (if any; never fake)', 'Agency waitlist nurture + Pro interest check (no date promised)', 'Refresh top posts, implement top landing copy test, 90-day review'], exit: 'Written 90-day review, 3 next-quarter bets, a content machine runnable in ≤8 focused hours/week.' }
  ],
  channels: [
    ['SEO long-tail + free tool', 'Compounding discovery', '1 pillar/week (W1–W8), then maintain', 'Non-brand visits, tool completions, demo clicks'],
    ['LinkedIn (founder-led)', 'Trust, agency/coach reach', '3 text-first posts/week', 'UTM demo visits, saves, substantive comments'],
    ['Short vertical video', 'Reach + product demo', '2/week cut from real captures', 'Watch-through, bio/demo clicks'],
    ['Email newsletter (“Proof Notes”)', 'Own the relationship', 'Every 2 weeks (when a list exists)', 'Click-to-demo, replies, unsubscribes'],
    ['X / build-in-public', 'Peer distribution, dev ICP', '3–5 short posts/week + replies', 'Profile clicks, bookmarks, demo visits'],
    ['Launch moments', 'Burst + backlinks', '1 wave in phase 1, 1 in phase 2', 'Referred visits, activation, feedback'],
    ['Communities (IH, Reddit, Discords)', 'Listening + trust', '3–5 replies/day, 1 value post/week', 'Quality feedback, zero removals'],
    ['Partnerships / co-marketing', 'Borrowed audience', '10 targeted pitches in phase 2', 'Reply rate, co-authored assets, Agency waitlist'],
    ['Instagram carousels', 'Save-worthy proof education', '1–2/week', 'Sends, saves, link-in-bio clicks'],
    ['YouTube long-form', 'Depth + SEO', '1/month from phase 2', 'Average view duration, demo UTM']
  ],
  notDoing: ['paid ads', 'cold email blasts', 'buying reviews or backlinks', 'head-term vanity SEO', 'native integration marketplace', 'promising billing dates', 'feature-chasing competitors'],
  risks: [
    ['Content volume outruns quality / AI slop', 'High', 'One pillar/week max; brand-editor + proof-steward gates; kill formats with no signal after 4 tries'],
    ['No real customer proof for months', 'Medium', 'Labelled fictional demos + build-in-public + product craft; collect consent early; never fake'],
    ['Pricing confusion during beta', 'Medium', 'Fact-sheet phrasing everywhere; proof-steward checks every mention; pricing copy tests'],
    ['Community rules violation / backlash', 'Medium', 'Launch runbook; no upvote asks/incentives; disclose founder; value-first standalone posts'],
    ['Solo-founder bandwidth', 'High', '8 focused hours/week ceiling; repurposing waterfall; templates; kill channels that don’t earn time'],
    ['Demo walls mistaken for real customers', 'Medium', 'Persistent “fictional demo brand” labels on every wall, caption and screenshot']
  ]
}

const context = {
  pipeline: [
    ['1', 'Signal', 'research-analyst / community-manager / growth-analyst', 'Idea with audience, job, evidence or labelled hypothesis'],
    ['2', 'Brief', 'content-director + seo-strategist', 'One-page brief: reader, takeaway, format, outline, proof, CTA'],
    ['3', 'Draft', 'longform / social / email / video writer', 'Complete draft at its canonical path; self-checked'],
    ['4', 'Edit', 'brand-editor', 'Verdict ship/rework; slop removed; voice consistent'],
    ['5', 'Proof', 'proof-steward', 'Claims table; PASS or PASS WITH FIXES; FAIL stops the line'],
    ['6', 'Visual', 'visual-designer', 'Rendered PNG inspected: no overflow, contrast, demo labels'],
    ['7', 'Publish', 'human founder', 'Scheduled with UTM, alt text, one CTA; link tested'],
    ['8', 'Atomize', 'content-repurposer', '10–14 native derivatives sequenced over 10–14 days'],
    ['9', 'Learn', 'growth-analyst', '7-day signal note: repeat / iterate / kill']
  ],
  pillars: [
    ['AB', 'Ask Better', '25%', 'Questions, scripts, examples and consent that get useful testimonials'],
    ['PB', 'Proof Without Bloat', '15%', 'Approval-first, calm software, honest beta; the category POV'],
    ['PL', 'The Proof Lab', '20%', 'Teardowns and before/after of labelled fictional demos'],
    ['OL', 'One Line Embed', '15%', 'Shadow DOM, themes, cookieless measurement, build notes'],
    ['AL', 'Agency & Local Proof', '15%', 'Repeatable proof workflows for agencies and local businesses'],
    ['PP', 'Proof in Public', '10%', 'Build-in-public, decisions, beta lessons — real numbers only']
  ],
  personas: [
    { name: 'Maya', role: 'Coach & course creator', pain: 'Praise lives in DMs and a Drive folder; no time to chase or design.', proof: 'One link + approval inbox + Editorial theme + CTA button.', cta: 'Open demo wall', channels: 'Instagram, LinkedIn, newsletters, search' },
    { name: 'Raka', role: 'Agency owner / freelance web designer', pain: 'Rebuilding reviews sections for every client; reviews stuck in WhatsApp/Google.', proof: 'Shadow DOM isolation, brand per wall, themes, export, 25 walls on Agency.', cta: 'Try demo / Agency waitlist', channels: 'LinkedIn, X, design communities, partners' },
    { name: 'Dev', role: 'Indie SaaS / product founder', pain: 'Needs proof on the landing page without a 40-tab review suite or cookie banner.', proof: 'One script tag, cookieless aggregate counts, open repo, honest beta.', cta: 'Copy embed snippet / live demo', channels: 'X, Show HN, Indie Hackers, technical blog' },
    { name: 'Sari', role: 'Local service business owner', pain: 'Word-of-mouth invisible on the website; no tech skills or time.', proof: 'Shareable form link, approval inbox, Daylight wall, one CTA.', cta: 'Start free / demo wall', channels: 'Instagram/Facebook, local groups, search' }
  ],
  claims: {
    green: ['One link collects testimonials; no customer account needed.', 'Every form submission lands as pending; approve, hide, feature, edit or delete before it goes live.', 'Hosted wall + one script tag embed; Shadow DOM keeps styles separate.', 'Four themes: Daylight (Free), Midnight & Editorial (Pro), Sunset (Agency waitlist).', 'Public walls & embeds: cookieless aggregate counts; no cookies or third-party ad trackers on those surfaces.', 'Free $0 plan (1 wall/1 form/25 testimonials). During public beta Pro-level features/limits unlocked free; no card; billing not wired; no billing date promised.', 'Video = YouTube/Vimeo links (Pro; unlocked in beta). Not native recording or upload.', 'Demo brands Fern & Field and Halcyon Studio are fictional and always labelled.'],
    amber: ['Competitor prices/features — only from their own current page, dated (“as of <Month Year>”), linked, and cleared by proof-steward. Never trash-talk.', '“Simpler/cheaper/faster than X” only as clearly framed opinion with a specific checkable comparison.', 'Third-party statistics only with source name, year, link, exact figure.', 'Engineering facts (PBKDF2 100k, zod, rate limits) explained plainly — never “unhackable” or “bank-level”.'],
    red: ['Fake customers, logos, quotes, ratings, counts, revenue, awards, “trusted by”.', 'Presenting Fern & Field / Halcyon Studio as real customers.', 'AI-generated testimonials or anything suggesting reviews can be manufactured.', '“Free forever”, “price locked”, “billing launches on <date>”, fake urgency.', '“Unlimited” walls/testimonials/forms; “GDPR compliant”; “unhackable”; guaranteed outcomes.', 'Native video recording/upload, Google/Trustpilot integrations, “No. 1” claims.']
  }
}

// ---------- stats ----------
const words = blog.reduce((n, b) => n + b.words, 0)
const stats = [
  { label: 'Specialist agents', value: String(team.reduce((n, g) => n + g.agents.length, 0)), sub: 'OpenCode project agents' },
  { label: 'Skills & commands', value: `${skills.length} + ${commands.length}`, sub: 'Reusable SOPs + slash commands' },
  { label: 'Research reports', value: String(research.length), sub: `${research.filter(r => r.status.startsWith('Final')).length} final · 1 partial synthesis` },
  { label: 'Long-form drafts', value: String(blog.length), sub: `${words.toLocaleString('en-US')} words drafted` },
  { label: 'Social posts', value: String(social.length), sub: `${new Set(social.map(s => s.platform)).size} platforms, W1–W7 + evergreen` },
  { label: 'Emails', value: String(emails.length), sub: `${new Set(emails.map(e => e.sequence)).size} sequences` },
  { label: 'Video scripts', value: String(videos.length), sub: 'Short, walkthrough, reuse' },
  { label: 'Rendered cards', value: String(cards.length), sub: '5 formats, PNG + captions/alt' },
  { label: 'Calendar', value: `${calendar.weeks.length} wks`, sub: `${calendar.weeks.reduce((n, w) => n + w.items.length, 0)} scheduled slots` },
  { label: 'Templates', value: String(templates.length), sub: 'Swipe file, consent, audit' }
]

// ---------- cards & library (trim fields the UI doesn't need) ----------
const cardsOut = cards.map(c => ({ id: c.id, kind: c.kind, format: c.format, carousel: c.carousel || null, eyebrow: c.eyebrow || '', title: Array.isArray(c.title) ? c.title.map(s => typeof s === 'string' ? s : s.t).join('') : (c.title || ''), caption: c.caption || (c.carousel ? (cards.find(x => x.carousel && x.carousel.id === c.carousel.id && x.caption) || {}).caption : '') || '', alt: c.alt, thumb: `thumbs/${c.id}.jpg`, png: `marketing/assets/social/${c.id}.png` }))

const data = {
  meta: {
    generatedAt: new Date().toISOString().slice(0, 10), live: LIVE, repo: REPO, blob: BLOB,
    toolUrl: `${LIVE}/tools/testimonial-questions/`, embedDemo: `${LIVE}/embed-demo`, demoWall: `${LIVE}/w/fern-and-field`, editorialWall: `${LIVE}/w/fern-and-field-stories`, demoForm: `${LIVE}/c/fern-and-field-story`,
    launchISO: '2027-01-13T15:01:00+07:00', launchLabel: 'Wed 13 Jan 2027 · 3:01 PM WIB (12:01 AM PT)',
    beta: 'Public beta: Pro-level features and limits are unlocked free while billing isn’t wired. No card. Listed prices when billing opens: Free $0, Pro $19/mo, Agency $49/mo (Agency is waitlist-only). No billing date promised.'
  },
  stats, team, skills, commands, research, plan, context, cards: cardsOut,
  calendar: { weeks: calendar.weeks, window: calendar.meta.window, guardrail: calendar.meta.mixGuardrail },
  launch: {
    anchor: launch.meta.anchorLaunch, goal: launch.meta.goal, primaryMetric: launch.meta.primaryMetric,
    platforms: launch.platforms.map(p => ({ name: p.name, launchDate: p.launchDate, launchTime: p.launchTime || '', cost: p.cost, status: p.status, requirements: p.requirements })),
    checklist: launch.checklist, utm: launch.utm,
    productHunt: { tagline: 'Testimonials that sell, minus the bloat.', description: 'Collect, curate, and embed testimonials without cookies. One shareable form, a calm moderation inbox, hosted walls in four themes, and a one-line Shadow DOM embed. Public walls and embeds use cookieless aggregate counts only. Free during public beta; Pro unlocked free while billing is unfinished. Demo workspace uses labelled fictional sample data.', file: 'marketing/content/launch/product-hunt.md' }
  },
  library: {
    social: social.map(s => ({ id: s.id, platform: s.platform, format: s.format, pillar: s.pillar, funnel: s.funnel, week: s.scheduled_week || '', hook: s.hook, body: s.body, cta: s.cta, card: s.card || null, hashtags: s.hashtags || [], status: s.status, link: s.link || '' })),
    emails: emails.map(e => ({ id: e.id, sequence: e.sequence, step: e.step, after: e.send_after_days, subject: e.subject, preheader: e.preheader, goal: e.goal, audience: e.audience, body: e.body, cta_label: e.cta_label, cta_url: e.cta_url, ps: e.ps || '', status: e.status })),
    videos: videos.map(v => ({ id: v.id, title: v.title, platform: v.platform, aspect: v.aspect, duration: v.duration_s, pillar: v.pillar, status: v.status, hook: v.hook, shots: v.shots, cta: v.cta, assets_needed: v.assets_needed })),
    blog, templates
  }
}

// ---------- assemble ----------
const template = read(M('hq', 'template.html'))
const payload = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
const html = template.replace('/*__HQ_DATA__*/null', payload)
if (html === template) throw new Error('Placeholder /*__HQ_DATA__*/null not found in template.html')

const outDir = M('hq-site')
mkdirSync(join(outDir, 'thumbs'), { recursive: true })
mkdirSync(join(outDir, 'fonts'), { recursive: true })
writeFileSync(join(outDir, 'index.html'), html)
for (const c of cardsOut) {
  const from = M('hq', 'thumbs', `${c.id}.jpg`)
  if (existsSync(from)) copyFileSync(from, join(outDir, 'thumbs', `${c.id}.jpg`))
  else console.warn('missing thumb:', c.id)
}
for (const f of ['fraunces.woff2', 'fraunces-italic.woff2', 'inter-var.woff2']) cpSync(join(root, 'videos', 'fonts', f), join(outDir, 'fonts', f))
writeFileSync(join(outDir, 'robots.txt'), 'User-agent: *\nAllow: /\n')
console.log(`HQ built: ${outDir}/index.html (${(html.length / 1024).toFixed(0)} KB), ${cardsOut.length} thumbs, data: ${social.length} social, ${emails.length} emails, ${videos.length} videos, ${blog.length} blog drafts, ${team.reduce((n, g) => n + g.agents.length, 0)} agents, ${skills.length} skills, ${commands.length} commands`)
