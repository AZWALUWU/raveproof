// SEO blog pipeline: generate a validated article, render a pending page, publish into src/public/blog, update index + sitemap.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import path from 'node:path'
import { STUDIO_DIR, REPO_DIR, STATE_DIR, DRAFT_DIR, loadConfig, readJson, writeJson, slugify, escapeHtml, words, truncate, dateKeyAt, isoAt, isoAtMs, dayNumber, log } from './util.mjs'
import { askJson } from './ai.mjs'
import { withAutofix } from './fix.mjs'
import { ensureResearch, researchDigest, topicForSlot, researchKey } from './research.mjs'
import { stage } from './progress.mjs'
import { scanClaims, guardrailPrompt } from './guardrails.mjs'

const TOPICS_FILE = path.join(STUDIO_DIR, 'data', 'topics.json')
const REGISTRY_FILE = path.join(STATE_DIR, 'blog.json')

export function loadBlogTopics() {
  return JSON.parse(readFileSync(TOPICS_FILE, 'utf8')).blog
}

export function chooseTopic(topics, state, dateKeyStr) {
  const used = new Set((state.posts || []).map(p => p.keyword))
  const start = dayNumber(dateKeyStr) % topics.length
  for (let i = 0; i < topics.length; i++) {
    const t = topics[(start + i) % topics.length]
    if (!used.has(t.keyword)) return t
  }
  return topics[start]
}

const INTERNAL_LINKS = [
  '/tools/testimonial-questions/',
  '/embed-demo',
  '/w/fern-and-field',
]

function paragraphsForStep(keyword, step, i) {
  const lead = ['Start here', 'Then make it concrete', 'Keep the ask small', 'Make it easy to say yes', 'Close the loop', 'Follow up gently'][i % 6]
  return `${lead}: ${step.charAt(0).toUpperCase() + step.slice(1)} This matters for ${keyword} because a specific, low-effort request is far easier to answer than a vague favour.`
}

function answerForQuestion(keyword, steps, i) {
  const a = steps[i % Math.max(1, steps.length)] || `Pick one recent customer win and ask with a single link.`
  const b = steps[(i + 1) % Math.max(1, steps.length)]
  return `${a}${b && b !== a ? ' ' + b : ''} Keep the request specific to ${keyword} and easy to answer in two minutes.`
}

export function fallbackPost(topic, dateKeyStr, research = null) {
  const keyword = topic.keyword
  const steps = topic.steps || []
  const mistakes = topic.mistakes || []
  const defaultFaq = [
    { q: `How do I get started with ${keyword}?`, a: 'Pick one recent customer win, send one short request with a single link, and give a small deadline. Approve or edit the reply before publishing.' },
    { q: 'How many testimonials do I need?', a: 'Three to five specific, honest testimonials are enough to start. Match each quote to the doubt it answers.' },
    { q: 'Can I collect testimonials without a developer?', a: 'Yes. Raveproof creates a shareable form link, a curation inbox, a hosted wall, and a one-line embed snippet.' },
  ]
  const researchedQuestions = (research?.keywordResearch?.questions || [])
    .filter(q => typeof q === 'string' && q.length >= 14 && q.toLowerCase() !== keyword.toLowerCase())
    .slice(0, 3)
    .map((q, i) => ({ q: q.charAt(0).toUpperCase() + q.slice(1) + (q.endsWith('?') ? '' : '?'), a: answerForQuestion(keyword, steps, i) }))
  const faq = researchedQuestions.length >= 3 ? researchedQuestions : [...researchedQuestions, ...defaultFaq].slice(0, 3)
  const related = (research?.keywordResearch?.relatedKeywords || []).map(k => k.term).filter(t => t.toLowerCase() !== keyword.toLowerCase()).slice(0, 5)
  const insight = research?.synthesis?.searchIntent ? `Search intent from our research: ${research.synthesis.searchIntent}.` : ''
  const relatedLine = related.length ? `Related searches worth answering alongside this guide include ${related.join(', ')}.` : ''
  const body = [
    `If you are searching for a practical guide to **${keyword}**, this walkthrough gives you a simple process you can run this week. ${topic.angle} Everything below is written for a busy small team: no new tools to learn, no awkward pressure on customers, and no invented statistics.`,
    '',
    [insight, relatedLine].filter(Boolean).join(' '),
    '',
    `## Why ${keyword} matters`,
    '',
    `Proof only works when it is specific, honest, and easy to find. A short quote that names a real outcome does more for a buyer than ten generic five-star badges. At the same time, publishing a customer's words without permission or context can damage trust. The goal is a repeatable habit: ask at the right moment, make replying simple, and show the result where hesitation happens.`,
    '',
    `## How to do it, step by step`,
    '',
    ...steps.flatMap((s, i) => [paragraphsForStep(keyword, s, i), '']),
    `## Mistakes to avoid`,
    '',
    ...mistakes.map(m => `- ${m}`),
    '',
    `## A lightweight way to run ${keyword}`,
    '',
    `[Raveproof](/) is built for exactly this loop. Customers open one link, give a 1–5 star rating, write a short note, and add their name, role, and company — no account needed. Every submission lands as pending so you can approve, hide, edit typos, feature the best quote, or delete it before anything goes public.`,
    '',
    `You can host the approved stories on a public wall with a theme and accent colour that match your brand, then embed the wall on your own site with one script tag. The widget renders inside a Shadow DOM so your site styles stay intact, and public walls and embeds use cookieless aggregate counters only. During the public beta, Pro-level features are unlocked free while billing is not open yet; there is no card required.`,
    '',
    `If you want better prompts first, try the free [Testimonial Questions Generator](${INTERNAL_LINKS[0]}), then preview the [live embed demo](${INTERNAL_LINKS[1]}) or explore the [sample wall](${INTERNAL_LINKS[2]}).`,
    '',
    `## Turn the advice into a weekly habit`,
    '',
    `The teams that get the most from ${keyword} do not run a one-off campaign. They block fifteen minutes every week to review new replies, approve the strongest ones, and update the pages where proof is missing. That small ritual keeps the library honest and current: old quotes retire when the offer changes, new customers see proof that matches the product they are buying today. Write the ask down, reuse the same short link, and track how many approved stories you have compared with the pages that still need them.`,
    '',
    `You do not need a large audience to start. One happy customer, one clear question, and one place to publish the answer is enough for the first version. Repeat that loop until it becomes routine, and let the results tell you which pages deserve more proof before you spend time on anything else.`,
    '',
    `## Frequently asked questions`,
    '',
    ...faq.flatMap(f => [`### ${f.q}`, '', f.a, '']),
  ].join('\n')
  return {
    title: topic.title,
    metaTitle: topic.title,
    metaDescription: topic.meta,
    slug: slugify(keyword),
    excerpt: topic.meta,
    bodyMarkdown: body,
    faq,
    tags: ['testimonials', 'social proof', slugify(keyword)],
  }
}

export function validatePost(post, { keyword, minWords = 700 } = {}) {
  const errors = []
  if (!post || typeof post !== 'object') return ['post is not an object']
  const title = String(post.title || ''), meta = String(post.metaDescription || ''), slug = String(post.slug || ''), body = String(post.bodyMarkdown || '')
  const kw = String(keyword || '').toLowerCase()
  const wc = words(body)
  if (title.length < 20 || title.length > 70) errors.push(`title length ${title.length} (need 20-70)`)
  if (meta.length < 70 || meta.length > 165) errors.push(`metaDescription length ${meta.length} (need 70-165)`)
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 70) errors.push('slug invalid')
  if (wc < minWords) errors.push(`body ${wc} words (need ${minWords}+)`)
  const h2s = [...body.matchAll(/^##\s+(.+)$/gm)].map(m => m[1].toLowerCase())
  if (h2s.length < 3) errors.push(`only ${h2s.length} H2 headings (need 3+)`)
  if (!kw) errors.push('missing target keyword')
  else {
    if (!title.toLowerCase().includes(kw)) errors.push('keyword missing from title')
    if (!meta.toLowerCase().includes(kw)) errors.push('keyword missing from metaDescription')
    const first150 = body.replace(/[#*`\[\]()]/g, ' ').split(/\s+/).slice(0, 150).join(' ').toLowerCase()
    if (!first150.includes(kw)) errors.push('keyword missing from first 150 words')
    if (!h2s.some(h => h.includes(kw))) errors.push('keyword missing from an H2')
    if (!body.toLowerCase().includes(kw)) errors.push('keyword missing from body')
  }
  const faq = Array.isArray(post.faq) ? post.faq : []
  if (faq.length < 3 || faq.some(f => !f?.q || !f?.a)) errors.push('need 3+ complete FAQ entries')
  const links = [...body.matchAll(/\]\((\/[^)\s]*|https?:\/\/[^)\s]+)\)/g)]
  if (links.length < 2) errors.push('need 2+ links in body')
  const claimHits = scanClaims(`${title}\n${meta}\n${body}\n${faq.map(f => `${f.q}\n${f.a}`).join('\n')}`)
  if (claimHits.length) errors.push('banned claim: ' + claimHits.slice(0, 3).map(h => h.rule).join(', '))
  if (post.metaTitle && (String(post.metaTitle).length < 20 || String(post.metaTitle).length > 70)) errors.push('metaTitle length invalid')
  return errors
}

export function mdToHtml(md) {
  const inline = s => escapeHtml(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, href) => {
      const safe = href.startsWith('/') || /^https?:\/\//.test(href) ? href : '#'
      return `<a href="${safe}">${label}</a>`
    })
    .replace(/`([^`]+)`/g, '<code>$1</code>')
  const out = []
  let list = null
  const closeList = () => { if (list) { out.push(`</${list}>`); list = null } }
  for (const raw of String(md).replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trim()
    if (!line) { closeList(); continue }
    let m
    if ((m = /^###\s+(.+)$/.exec(line))) { closeList(); out.push(`<h3>${inline(m[1])}</h3>`) }
    else if ((m = /^##\s+(.+)$/.exec(line))) { closeList(); out.push(`<h2>${inline(m[1])}</h2>`) }
    else if ((m = /^#\s+(.+)$/.exec(line))) { closeList(); out.push(`<h2>${inline(m[1])}</h2>`) }
    else if ((m = /^[-*]\s+(.+)$/.exec(line))) { if (list !== 'ul') { closeList(); out.push('<ul>'); list = 'ul' } out.push(`<li>${inline(m[1])}</li>`) }
    else if ((m = /^\d+[.)]\s+(.+)$/.exec(line))) { if (list !== 'ol') { closeList(); out.push('<ol>'); list = 'ol' } out.push(`<li>${inline(m[1])}</li>`) }
    else { closeList(); out.push(`<p>${inline(line)}</p>`) }
  }
  closeList()
  return out.join('\n')
}

function jsonLd(post, cfg) {
  const url = `${cfg.siteBaseUrl}/blog/${post.slug}/`
  const graph = [
    {
      '@type': 'Article', headline: post.title, description: post.metaDescription, datePublished: post.date, dateModified: post.date,
      mainEntityOfPage: url, inLanguage: 'en', author: { '@type': 'Organization', name: 'Raveproof' }, publisher: { '@type': 'Organization', name: 'Raveproof' },
    },
    {
      '@type': 'FAQPage', mainEntity: post.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: cfg.siteBaseUrl + '/' },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${cfg.siteBaseUrl}/blog/` },
        { '@type': 'ListItem', position: 3, name: post.title, item: url },
      ],
    },
  ]
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

const CSS = `:root{--ink:#130E1A;--paper:#F7EFE5;--grape:#1C0F17;--coral:#FF3D6E;--tangerine:#FF8A3D;--line:#e7dccb}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:18px/1.65 Inter,system-ui,sans-serif}header,main,footer{max-width:760px;margin:0 auto;padding:0 22px}header{padding-top:28px;display:flex;justify-content:space-between;align-items:center}a{color:var(--grape)}.brand{font-weight:800;text-decoration:none;font-size:20px}.btn{display:inline-block;background:linear-gradient(120deg,var(--coral),var(--tangerine));color:#1C0F17!important;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:999px}nav.crumb{font-size:14px;color:#6b5a7a;margin:26px 0 8px}h1{font-size:clamp(34px,5vw,52px);line-height:1.08;letter-spacing:-.02em;margin:.2em 0 .3em}h2{font-size:30px;line-height:1.15;margin:1.6em 0 .5em}h3{font-size:21px;margin:1.3em 0 .3em}p{margin:0 0 1em}article{background:#FFF9F2;border:1px solid var(--line);border-radius:22px;padding:clamp(22px,5vw,52px);margin:24px 0 40px;box-shadow:0 18px 50px -34px rgba(59,29,90,.4)}.meta{font-size:14px;color:#6b5a7a;margin-bottom:22px}article ul,article ol{padding-left:1.2em}article li{margin:.35em 0}.cta{margin:32px 0;padding:24px;border-radius:18px;background:#FFF9F2;border:1px solid #FF3D6E55}.cta h2{margin-top:0}.faq{border-top:1px solid var(--line);margin-top:34px;padding-top:8px}footer{padding:24px 22px 46px;color:#6b5a7a;font-size:14px}.cards{display:grid;gap:18px;padding:0;list-style:none}.cards a{display:block;background:#FFF9F2;border:1px solid var(--line);border-radius:18px;padding:22px;text-decoration:none}.cards b{font-size:21px;display:block;margin-bottom:6px}.cards span{color:#5b4a6b;font-size:15px}@media(prefers-color-scheme:dark){body{background:#130E1A;color:#FFF6EC}article,.cards a{background:#1F142B;border-color:#3A2A4D}.meta,footer,nav.crumb{color:#C9B8D9}.cta{background:#241832;border-color:#4A2E6F}a{color:#FF6B8E}}`

export function blogPageHtml(post, cfg) {
  const url = `${cfg.siteBaseUrl}/blog/${post.slug}/`
  const bodyHtml = mdToHtml(post.bodyMarkdown)
  const faqHtml = post.faq.map(f => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('\n')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(post.metaTitle || post.title)}</title>
<meta name="description" content="${escapeHtml(post.metaDescription)}">
<link rel="canonical" href="${escapeHtml(url)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${escapeHtml(post.title)}">
<meta property="og:description" content="${escapeHtml(post.metaDescription)}">
<meta property="og:url" content="${escapeHtml(url)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(post.title)}">
<meta name="twitter:description" content="${escapeHtml(post.metaDescription)}">
<script type="application/ld+json">${jsonLd(post, cfg)}</script>
<style>${CSS}</style>
</head>
<body>
<header><a class="brand" href="/">Raveproof</a><a class="btn" href="/">Start free</a></header>
<main>
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blog/">Blog</a></nav>
<article>
<h1>${escapeHtml(post.title)}</h1>
<p class="meta">Published ${escapeHtml(post.date)} · ${words(post.bodyMarkdown)} words</p>
${bodyHtml}
<div class="cta"><h2>Turn happy customers into proof</h2><p>Collect testimonials with one link, curate them in one calm inbox, and publish a wall of love on your site in minutes.</p><a class="btn" href="/">Start free</a></div>
</article>
</main>
<footer>Raveproof · Testimonials that sell, minus the bloat. <a href="/blog/">All articles</a></footer>
</body>
</html>
`
}

export function blogIndexHtml(posts, cfg) {
  const items = posts.map(p => `<li><a href="/blog/${escapeHtml(p.slug)}/"><b>${escapeHtml(p.title)}</b><span>${escapeHtml(p.description)}</span></a></li>`).join('\n')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Blog — practical testimonial and social-proof guides | Raveproof</title>
<meta name="description" content="Practical guides on collecting, curating, and publishing customer testimonials that build trust without fake reviews or heavy review software.">
<link rel="canonical" href="${cfg.siteBaseUrl}/blog/"><style>${CSS}</style>
</head>
<body>
<header><a class="brand" href="/">Raveproof</a><a class="btn" href="/">Start free</a></header>
<main><nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> / Blog</nav>
<h1>Testimonial &amp; social-proof guides</h1>
<p>Short, practical playbooks for asking, collecting and showing honest customer stories.</p>
<ul class="cards">${items || '<li><p>No articles yet.</p></li>'}</ul>
</main>
<footer>Raveproof · <a href="/">Home</a></footer>
</body>
</html>
`
}

export function sitemapXml(posts, cfg, today) {
  const urls = [
    { loc: `${cfg.siteBaseUrl}/`, lastmod: today },
    { loc: `${cfg.siteBaseUrl}/embed-demo`, lastmod: today },
    { loc: `${cfg.siteBaseUrl}/tools/testimonial-questions/`, lastmod: today },
    { loc: `${cfg.siteBaseUrl}/blog/`, lastmod: today },
    ...posts.map(p => ({ loc: `${cfg.siteBaseUrl}/blog/${p.slug}/`, lastmod: p.date })),
  ]
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${escapeHtml(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`
}

function buildAiPostPrompt(topic, research = null) {
  const digest = researchDigest(research)
  return [
    'You are writing one SEO article for the Raveproof blog. Return ONLY a JSON object, no markdown fence, no commentary.',
    'Keys: title (string), metaTitle (string), metaDescription (string), slug (kebab-case), excerpt (string), bodyMarkdown (string), faq (array of 3-4 {q,a}), tags (array of strings).',
    `Target keyword: "${topic.keyword}"`,
    `Working title: "${topic.title}"`,
    `Meta description: "${topic.meta}"`,
    `Angle: ${topic.angle}`,
    digest ? `\nDEEP RESEARCH DOSSIER (use it; do not copy competitor wording or invent anything beyond it):\n${digest}\n` : '',
    'Rules: 900-1300 words; keyword in title, metaDescription, first 100 words and at least one H2; at least 4 H2 headings; include at least 2 markdown links to these internal paths: /tools/testimonial-questions/, /embed-demo, /w/fern-and-field, /; 3+ FAQ entries.',
    'Use the research: answer the real questions people search, cover the angles/content gaps, follow the winning title patterns, and weave related searches naturally into H2/H3s. If the research is missing or weak, rely only on the topic brief and product facts; never fabricate research findings, stats, or sources.',
    guardrailPrompt(),
  ].filter(Boolean).join('\n')
}

export const BLOG_QUEUE_FILE = path.join(STATE_DIR, 'blog-queue.json')
const PENDING_DIR = path.join(DRAFT_DIR, 'pending')

// 4 posts/day by default; first due at blog.startHour, then one every blog.intervalHours (07, 11, 15, 19 WIB).
export function scheduleBlogSlots(cfg, dateKey) {
  const count = cfg.daily?.blogPosts || 4
  const startHour = cfg.blog?.startHour ?? 7
  const intervalHours = cfg.blog?.intervalHours ?? 4
  return Array.from({ length: count }, (_, slot) => ({
    slot, index: slot + 1, intervalHours,
    scheduledAt: isoAt(dateKey, startHour * 60 + slot * intervalHours * 60, cfg.timezone),
  }))
}

async function composePost({ topic, dateKey, research, cfg }) {
  let post = null, source = 'fallback'
  const tryAi = async () => {
    stage('blog', { detail: 'menunggu AI menulis draf (fallback otomatis bila tidak tersedia)' })
    const data = await askJson(buildAiPostPrompt(topic, research), { cfg, agent: cfg.ai?.blogAgent || undefined })
    if (!data) return null
    const cleaned = {
      title: String(data.title || '').trim(), metaTitle: String(data.metaTitle || data.title || '').trim(),
      metaDescription: String(data.metaDescription || '').trim(), slug: slugify(data.slug || topic.keyword),
      excerpt: String(data.excerpt || data.metaDescription || '').trim(), bodyMarkdown: String(data.bodyMarkdown || '').trim(),
      faq: Array.isArray(data.faq) ? data.faq.map(f => ({ q: String(f.q || '').trim(), a: String(f.a || '').trim() })) : [],
      tags: Array.isArray(data.tags) ? data.tags.map(String).slice(0, 8) : [],
    }
    const errs = validatePost(cleaned, { keyword: topic.keyword, minWords: cfg.blog.minWords })
    if (errs.length) { log('blog.aiRejected', { errors: errs }); return null }
    return cleaned
  }
  post = await tryAi()
  if (post) { source = 'ai'; stage('blog', { detail: 'draf AI lolos validasi' }) }
  else {
    stage('blog', { detail: 'AI tidak tersedia, menyusun dari bank topik + riset' })
    post = fallbackPost(topic, dateKey, research)
    const errs = validatePost(post, { keyword: topic.keyword, minWords: cfg.blog.minWords })
    if (errs.length) throw new Error('fallback blog failed SEO gate: ' + errs.join('; '))
    stage('blog', { detail: `draf deterministik lolos gate SEO (${words(post.bodyMarkdown)} kata)` })
  }
  stage('blog', { detail: 'memvalidasi gate SEO' })
  const errs = validatePost(post, { keyword: topic.keyword, minWords: cfg.blog.minWords })
  if (errs.length) throw new Error('blog failed SEO gate: ' + errs.join('; '))
  post.date = dateKey
  post.faq = post.faq.slice(0, 5)
  post.metaTitle = post.metaTitle || post.title
  post.excerpt = post.excerpt || post.metaDescription
  post.tags = post.tags || []
  return { post, source }
}

// Generates all blog posts for the day into the publish queue (pending HTML). Nothing goes live here.
export async function generateDailyBlogs({ dateKey: dk, cfg = loadConfig(), force = false, stateFile = REGISTRY_FILE, queueFile = BLOG_QUEUE_FILE, draftDir = DRAFT_DIR } = {}) {
  const today = dk || dateKeyAt(new Date(), cfg.timezone)
  if (!cfg.blog?.enabled) return { skipped: true, date: today, created: [], existing: [], failed: [], total: 0 }
  const count = cfg.daily?.blogPosts || 4
  const topics = loadBlogTopics()
  const slots = scheduleBlogSlots(cfg, today)
  const queue = readJson(queueFile, { entries: [] })
  const state = readJson(stateFile, { posts: [] })
  const created = [], existing = [], failed = []
  stage('blog', { status: 'running', percent: 0, detail: `0/${count} artikel · jadwal ${slots[0]?.scheduledAt?.slice(11, 16)}–${slots[count - 1]?.scheduledAt?.slice(11, 16)} tiap ${cfg.blog?.intervalHours ?? 4} jam` })
  for (let slot = 0; slot < count; slot++) {
    const topic = topicForSlot(topics, today, slot, count)
    const id = `${today}-b${slot + 1}`
    const sched = slots[slot]
    const prev = queue.entries.find(e => e.id === id)
    if (prev && !(force && prev.status === 'queued')) {
      existing.push(prev)
      stage('blog', { percent: Math.round(((slot + 1) / count) * 100), detail: `artikel ${slot + 1}/${count} sudah ada: /blog/${prev.slug}/ (${prev.status})` })
      continue
    }
    try {
      const article = await withAutofix(`blog-${id}`, async () => {
        stage('blog', { status: 'running', percent: Math.round((slot / count) * 100), detail: `artikel ${slot + 1}/${count} · riset mendalam "${topic.keyword}"` })
        const research = await ensureResearch({ dateKey: today, cfg, topicOverride: topic, storageKey: researchKey(today, slot) })
        stage('blog', { detail: `artikel ${slot + 1}/${count} · "${topic.keyword}" · riset ${research?.status || 'offline'}` })
        const { post, source } = await composePost({ topic, dateKey: today, research, cfg })
        // Never clobber another published or queued post's slug.
        const taken = new Set([
          ...state.posts.map(p => p.slug),
          ...queue.entries.filter(e => e.id !== id).map(e => e.slug),
        ])
        let slug = post.slug
        if (taken.has(slug)) slug = `${post.slug}-${today}`
        post.slug = slug
        const record = {
          slug, title: post.title, description: post.metaDescription, date: today, keyword: topic.keyword,
          url: `/blog/${slug}/`, words: words(post.bodyMarkdown), source,
          researchDate: research?.date || null, researchQuestions: (research?.keywordResearch?.questions || []).slice(0, 5),
        }
        stage('blog', { detail: `artikel ${slot + 1}/${count} · menulis draft + halaman pending` })
        mkdirSync(draftDir, { recursive: true })
        const draft = `---\ntitle: "${post.title.replace(/"/g, '\\"')}"\ndate: ${today}\nslug: ${slug}\nkeyword: ${topic.keyword}\nmetaDescription: "${post.metaDescription.replace(/"/g, '\\"')}"\nsource: ${source}\nscheduledAt: ${sched.scheduledAt}\n---\n\n${post.bodyMarkdown}\n`
        writeFileSync(path.join(draftDir, `${today}-${slug}.md`), draft)
        mkdirSync(PENDING_DIR, { recursive: true })
        const pendingFile = path.join(PENDING_DIR, `${id}.html`)
        writeFileSync(pendingFile, blogPageHtml(post, cfg))
        return { record, htmlPath: path.relative(REPO_DIR, pendingFile).split(path.sep).join('/') }
      }, { cfg, context: `blog ${id} slot ${slot + 1} keyword=${topic.keyword}`, attempts: cfg.ai?.maxFixAttempts || 2 })

      const entry = {
        id, date: today, slot: slot + 1, scheduledAt: sched.scheduledAt, status: 'queued',
        ...article.record, htmlPath: article.htmlPath,
        createdAt: new Date().toISOString(), publishedAt: null,
      }
      queue.entries = [...queue.entries.filter(e => e.id !== id), entry].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt) || a.id.localeCompare(b.id))
      writeJson(queueFile, queue)
      created.push(entry)
      stage('blog', { percent: Math.round(((slot + 1) / count) * 100), detail: `artikel ${slot + 1}/${count} siap · /blog/${entry.slug}/ · dijadwalkan ${entry.scheduledAt}` })
      log('blog.generated', { date: today, id, slot: slot + 1, slug: entry.slug, words: entry.words, source: entry.source, scheduledAt: entry.scheduledAt })
    } catch (err) {
      const msg = String(err?.message || err).slice(0, 300)
      failed.push({ id, slot: slot + 1, error: msg })
      log('blog.failed', { id, error: msg })
      stage('blog', { percent: Math.round(((slot + 1) / count) * 100), detail: `artikel ${slot + 1}/${count} gagal: ${msg.slice(0, 90)}` })
    }
  }
  stage('blog', { percent: 100, detail: `${created.length} dibuat · ${existing.length} sudah ada · ${failed.length} gagal · publish lewat tick (1 artikel tiap ${cfg.blog?.intervalHours ?? 4} jam)` })
  return { date: today, created, existing, failed, total: count }
}

// Publishes due blog posts from the queue: one at a time, minimum interval between actual publications.
// If several posts are overdue, only the oldest publishes now and the rest are pushed forward sequentially.
export function publishDueBlogs({ now = Date.now(), cfg = loadConfig(), stateFile = REGISTRY_FILE, queueFile = BLOG_QUEUE_FILE, publishRoot = path.join(REPO_DIR, 'src', 'public') } = {}) {
  const queue = readJson(queueFile, { entries: [] })
  const state = readJson(stateFile, { posts: [] })
  const intervalMs = (cfg.blog?.intervalHours ?? 4) * 3600000
  const tz = cfg.timezone
  const lastPublished = queue.entries.filter(e => e.status === 'published' && e.publishedAt).map(e => Date.parse(e.publishedAt)).filter(Number.isFinite).sort((a, b) => b - a)[0] || 0
  const due = queue.entries.filter(e => e.status === 'queued' && Date.parse(e.scheduledAt) <= now).sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt) || a.id.localeCompare(b.id))
  const published = [], deferred = []
  let cursor = lastPublished, dirty = false
  for (let i = 0; i < due.length; i++) {
    const entry = due[i]
    const earliest = cursor ? cursor + intervalMs : 0
    if (now < earliest) {
      let next = earliest
      for (const rest of due.slice(i)) {
        const old = rest.scheduledAt
        const shifted = Math.max(Date.parse(old), next)
        const newIso = isoAtMs(shifted, tz)
        if (newIso !== old) {
          rest.scheduledAt = newIso
          rest.rescheduledAt = new Date(now).toISOString()
          deferred.push({ id: rest.id, from: old, to: newIso })
          log('blog.deferred', { id: rest.id, from: old, to: newIso, reason: `jarak antar artikel minimal ${cfg.blog?.intervalHours ?? 4} jam` })
          dirty = true
        }
        next = shifted + intervalMs
      }
      break
    }
    const htmlAbs = path.resolve(REPO_DIR, entry.htmlPath || '')
    if (!entry.htmlPath || !existsSync(htmlAbs)) {
      entry.status = 'failed'; entry.error = 'pending html missing'; entry.failedAt = new Date(now).toISOString(); dirty = true
      log('blog.publishFailed', { id: entry.id, error: entry.error })
      continue
    }
    if (state.posts.some(p => p.slug === entry.slug)) { entry.slug = `${entry.slug}-${entry.date}`; entry.url = `/blog/${entry.slug}/` }
    if (cfg.blog?.publishToSite !== false) {
      const html = readFileSync(htmlAbs, 'utf8')
      const postDir = path.join(publishRoot, 'blog', entry.slug)
      mkdirSync(postDir, { recursive: true })
      writeFileSync(path.join(postDir, 'index.html'), html)
    }
    const record = { slug: entry.slug, title: entry.title, description: entry.description, date: entry.date, keyword: entry.keyword, url: entry.url || `/blog/${entry.slug}/`, words: entry.words, source: entry.source, researchDate: entry.researchDate || null, researchQuestions: entry.researchQuestions || [] }
    state.posts = [record, ...state.posts.filter(p => p.slug !== entry.slug)].sort((a, b) => String(b.date).localeCompare(String(a.date)))
    entry.status = 'published'
    entry.publishedAt = new Date(now).toISOString()
    published.push({ id: entry.id, slug: entry.slug, url: record.url, scheduledAt: entry.scheduledAt, publishedAt: entry.publishedAt })
    log('blog.published', { date: entry.date, id: entry.id, slug: entry.slug, words: entry.words, source: entry.source, keyword: entry.keyword, scheduledAt: entry.scheduledAt, publishedAt: entry.publishedAt })
    cursor = now
    dirty = true
  }
  if (published.length) {
    if (cfg.blog?.publishToSite !== false) {
      mkdirSync(path.join(publishRoot, 'blog'), { recursive: true })
      writeFileSync(path.join(publishRoot, 'blog', 'index.html'), blogIndexHtml(state.posts, cfg))
      writeFileSync(path.join(publishRoot, 'sitemap.xml'), sitemapXml(state.posts, cfg, dateKeyAt(new Date(now), tz)))
      writeFileSync(path.join(publishRoot, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${cfg.siteBaseUrl}/sitemap.xml\n`)
    }
    writeJson(stateFile, state)
  }
  if (dirty) writeJson(queueFile, queue)
  return { published, deferred, queue }
}
