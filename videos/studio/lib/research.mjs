// Deep research stage: runs before any content is written and grounds blog + video + captions + hashtags.
// Sources: Google web autocomplete (many seed/modifier queries), YouTube search results + video descriptions,
// local studio topic bank, and optional opencode AI synthesis. Every finding carries its source.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { STUDIO_DIR, STATE_DIR, loadConfig, readJson, writeJson, slugify, dateKeyAt, dayNumber, log } from './util.mjs'
import { askJson } from './ai.mjs'
import { stage } from './progress.mjs'
import { guardrailPrompt } from './guardrails.mjs'

function loadTopicsFile() {
  return JSON.parse(readFileSync(path.join(STUDIO_DIR, 'data', 'topics.json'), 'utf8'))
}

// Each day owns `count` consecutive blog topics; slot 0 is also the base dossier used by videos.
export function topicForSlot(topics, dateKey, slot, count = 4) {
  return topics[(dayNumber(dateKey) * count + slot) % topics.length]
}

export function topicsForDate(topics, dateKey, count = 4) {
  return Array.from({ length: count }, (_, slot) => topicForSlot(topics, dateKey, slot, count))
}

export function researchKey(dateKey, slot) {
  return slot === 0 ? dateKey : `${dateKey}-b${slot + 1}`
}

const RESEARCH_DIR = path.join(STUDIO_DIR, 'research')
const STATE_RESEARCH_DIR = path.join(STATE_DIR, 'research')
const REGISTRY_FILE = path.join(STATE_DIR, 'blog.json')

const STOP_TAGS = new Set(['fyp', 'fypage', 'foryou', 'foryoupage', 'viral', 'trending', 'shorts', 'shortsfeed', 'youtube', 'ytshorts', 'subscribe', 'like', 'follow', 'reels', 'reelsinstagram', 'explore', 'explorepage', 'love', 'funny', 'video', 'shortsyoutube', 'foryoupage', 'youtubeshorts', 'content', 'creator', 'insta', 'instagram', 'tiktok', 'fbf', 'reef'])
const STOP_WORDS = new Set(['how', 'the', 'for', 'and', 'with', 'your', 'you', 'that', 'this', 'from', 'what', 'when', 'why', 'are', 'best', 'to', 'of', 'in', 'on', 'a', 'an', 'is', 'it', 'be', 'do', 'does', 'can', 'should', 'about', 'not', 'or', 'my', 'our', 'their', 'get', 'make', 'more', 'most', 'vs', 'without', 'after', 'before', 'into', 'at', 'by', 'as'])

export function decodeEntities(s = '') {
  return String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
}

function stripTags(s = '') {
  return decodeEntities(String(s).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
}

async function fetchText(url, { timeoutMs = 12000, headers = {} } = {}) {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      signal: ctl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
        ...headers,
      },
    })
    if (!res.ok) return null
    return await res.text()
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export function parseSuggestions(text) {
  if (!text) return []
  try {
    const data = JSON.parse(text)
    return Array.isArray(data?.[1]) ? data[1].map(String).filter(Boolean) : []
  } catch {
    return []
  }
}

export async function googleSuggest(query, timeoutMs) {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=${encodeURIComponent(query)}`
  const text = await fetchText(url, { timeoutMs })
  return parseSuggestions(text)
}

// Extract the JSON object assigned after `marker` in an HTML page (balanced braces, string-aware).
export function extractJsonAfter(html, marker) {
  const at = String(html).indexOf(marker)
  if (at === -1) return null
  let i = html.indexOf('{', at)
  if (i === -1) return null
  let depth = 0, inStr = false, esc = false
  for (let j = i; j < html.length; j++) {
    const ch = html[j]
    if (inStr) {
      if (esc) esc = false
      else if (ch === '\\') esc = true
      else if (ch === '"') inStr = false
    } else if (ch === '"') inStr = true
    else if (ch === '{') depth++
    else if (ch === '}') { depth--; if (depth === 0) { try { return JSON.parse(html.slice(i, j + 1)) } catch { return null } } }
  }
  return null
}

function walkFind(node, key, out = [], limit = 200) {
  if (!node || typeof node !== 'object' || out.length >= limit) return out
  if (Array.isArray(node)) { for (const x of node) walkFind(x, key, out, limit); return out }
  if (node[key] && typeof node[key] === 'object' && !Array.isArray(node[key])) out.push(node[key])
  for (const v of Object.values(node)) if (v && typeof v === 'object') walkFind(v, key, out, limit)
  return out
}

const textOf = obj => obj?.runs?.map(r => r.text || '').join('') || obj?.simpleText || obj?.content || ''
export const lengthOf = obj => obj?.runs?.map(r => r.text || '').join('') || obj?.simpleText || ''

function parseViews(text) {
  const m = /([\d.,]+)\s*([KMB])?/i.exec(String(text || '').replace(/,/g, ''))
  if (!m) return 0
  const n = parseFloat(m[1]) || 0
  const mult = { k: 1e3, m: 1e6, b: 1e9 }[(m[2] || '').toLowerCase()] || 1
  return Math.round(n * mult)
}

export function parseYouTubeVideos(html, limit = 10) {
  const data = extractJsonAfter(html, 'ytInitialData')
  if (!data) return []
  const renderers = walkFind(data, 'videoRenderer')
  const seen = new Set(), videos = []
  for (const v of renderers) {
    const id = v.videoId
    if (!id || seen.has(id)) continue
    seen.add(id)
    const title = textOf(v.title)
    if (!title) continue
    videos.push({
      videoId: id,
      title,
      url: `https://www.youtube.com/watch?v=${id}`,
      channel: textOf(v.ownerText) || textOf(v.longBylineText),
      views: parseViews(v.viewCountText?.simpleText || textOf(v.viewCountText) || v.shortViewCountText?.simpleText),
      viewsLabel: v.viewCountText?.simpleText || textOf(v.viewCountText) || v.shortViewCountText?.simpleText || '',
      published: v.publishedTimeText?.simpleText || '',
      length: v.lengthText?.simpleText || '',
      snippet: (v.detailedMetadataSnippets?.[0]?.snippetText?.runs || []).map(r => r.text || '').join('') || '',
    })
    if (videos.length >= limit) break
  }
  return videos
}

export function extractYouTubeWatchInfo(html) {
  const data = extractJsonAfter(html, 'ytInitialPlayerResponse')
  const vd = data?.videoDetails || {}
  const description = vd.shortDescription || extractMetaDescription(html)
  return { description, title: vd.title || '', keywords: Array.isArray(vd.keywords) ? vd.keywords : [], viewCount: Number(vd.viewCount || 0) || null }
}

export function extractMetaDescription(html) {
  if (!html) return ''
  const m = /<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["'][^>]*>/i.exec(html) || /<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["'][^>]*>/i.exec(html)
  return m ? stripTags(m[1]) : ''
}

export function extractHashtags(text) {
  const counts = new Map()
  for (const m of String(text || '').matchAll(/(?:^|[\s])#([A-Za-z][A-Za-z0-9_]{1,29})/g)) {
    const tag = m[1].toLowerCase()
    if (STOP_TAGS.has(tag)) continue
    counts.set(tag, (counts.get(tag) || 0) + 1)
  }
  return counts
}

export function tokenize(text) {
  return String(text || '').toLowerCase().match(/[a-z0-9]+/g)?.filter(t => t.length > 2 && !STOP_WORDS.has(t)) || []
}

// Classify title patterns from top videos; returns counts + examples.
export function analyzeTitlePatterns(titles) {
  const rules = [
    ['question', /^\s*(how|what|why|when|which|who|where|can|do|does|should|is|are)\b.*\?|\?\s*$/i],
    ['how-to', /^\s*how\s+(to|i|you|we)\b/i],
    ['listicle-number', /^\s*\d+\s/],
    ['mistakes-to-avoid', /\b(mistake|mistakes|avoid|wrong|stop doing|don't do)\b/i],
    ['tips-and-tricks', /\b(tips?|tricks?|hacks?|checklist|guide|ideas?)\b/i],
    ['stop-command', /^\s*(stop|don't|never|quit)\b/i],
    ['you-framed', /\b(you|your|you're)\b/i],
    ['secrets-nobody-tells', /\b(secret|nobody|no one|truth|nobody talks)\b/i],
    ['before-after', /\b(before|after|vs\.?|versus|changed|turn(ed)?)\b/i],
    ['time-promise', /\b(\d+\s*(seconds?|secs?|minutes?|mins?|days?|steps?))\b/i],
    ['case-study', /\b(case study|i tried|we tried|experiment|results?|review)\b/i],
  ]
  const patterns = []
  for (const [name, re] of rules) {
    const hits = titles.filter(t => re.test(t))
    if (hits.length) patterns.push({ pattern: name, count: hits.length, share: hits.length / Math.max(1, titles.length), examples: hits.slice(0, 3) })
  }
  const bigrams = new Map()
  for (const t of titles) {
    const toks = tokenize(t)
    for (let i = 0; i < toks.length - 1; i++) {
      const bg = toks[i] + ' ' + toks[i + 1]
      bigrams.set(bg, (bigrams.get(bg) || 0) + 1)
    }
  }
  const phrases = [...bigrams.entries()].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([phrase, count]) => ({ phrase, count }))
  return { patterns: patterns.sort((a, b) => b.count - a.count), phrases }
}

export function deriveKeywords(queriesToSuggestions) {
  const kwCount = new Map(), qCount = new Map()
  const buckets = { examples: [], tips: [], mistakes: [], questions: [], captions: [], hashtags: [] }
  const all = []
  for (const [query, suggestions] of Object.entries(queriesToSuggestions || {})) {
    for (const s of suggestions || []) {
      const raw = String(s).trim()
      if (!raw) continue
      const low = raw.toLowerCase()
      all.push({ text: raw, query })
      const isQ = /^(how|what|why|when|where|which|who|can|does|do|should|is|are)\b/i.test(raw) || raw.endsWith('?')
      const map = isQ ? qCount : kwCount
      map.set(raw, (map.get(raw) || 0) + 1)
      for (const [name, re] of Object.entries({ examples: /examples?|template|sample/i, tips: /tips?|ideas?|best|checklist|guide/i, mistakes: /mistakes?|avoid|wrong|not to|don'ts?/i, questions: /questions?/i, captions: /captions?|hooks?|quotes?/i, hashtags: /hashtags?/i })) {
        if (re.test(low) && !buckets[name].includes(raw)) buckets[name].push(raw)
      }
    }
  }
  const sortMap = m => [...m.entries()].sort((a, b) => b[1] - a[1]).map(([term, count]) => ({ term, count }))
  const questions = sortMap(qCount).slice(0, 20).map(({ term, count }) => ({ question: term, count }))
  // A question is any suggestion in the question bucket that isn't already captured.
  for (const q of buckets.questions) if (!questions.some(x => x.question === q)) questions.push({ question: q, count: 1 })
  const allQuestions = [...new Set([...questions.map(q => q.question), ...Object.values(queriesToSuggestions || {}).flat().filter(s => /^(how|what|why|when|where|which|who|can|does|do|should|is|are)\b/i.test(s))])].slice(0, 24)
  return {
    queries: Object.keys(queriesToSuggestions || {}),
    suggestionCount: all.length,
    relatedKeywords: sortMap(kwCount).slice(0, 30),
    questions: allQuestions,
    buckets,
  }
}

export function rankHashtags({ keyword, seeds = [], baseHashtags = [], ytHashtags = {}, autocomplete = [], platform = 'general' }) {
  const scores = new Map()
  const add = (tagRaw, weight, source) => {
    const tag = String(tagRaw).replace(/^#/, '').toLowerCase()
    if (!/^[a-z][a-z0-9_]{1,29}$/.test(tag) || (source !== 'platform_format' && STOP_TAGS.has(tag))) return
    const cur = scores.get(tag) || { tag, score: 0, evidence: [] }
    cur.score += weight
    if (source && !cur.evidence.some(e => e.source === source)) cur.evidence.push({ source })
    scores.set(tag, cur)
  }
  // Scores are additive; evidence records where the tag came from, never invented volume metrics.
  for (const [tag, count] of Object.entries(ytHashtags || {})) add(tag, 4 + Math.min(6, Number(count) * 2), `youtube_descriptions:${count}`)
  for (const tag of baseHashtags) add(tag, 2.5, 'account_base')
  const kwTokens = tokenize(keyword).filter(t => !['ask', 'get', 'collect', 'write', 'good', 'best', 'small', 'business', 'when', 'use', 'using'].includes(t))
  const key = (kwTokens.slice(0, 2).join('') || tokenize(keyword).slice(0, 2).join('') || 'proof').slice(0, 18)
  const derived = [
    key, key + 'tips', key + 'questions', key + 'examples',
    'testimonialtips', 'testimonials', 'socialproof', 'customerstories', 'smallbusiness', 'marketingtips',
  ].filter(t => t.length >= 4 && t.length <= 26)
  derived.forEach((t, i) => add(t, i === 0 ? 3.8 : i < 4 ? 3.2 : Math.max(1.6, 2.4 - i * 0.08), 'keyword_derived'))
  const platformHints = { instagram: /instagram|insta|reels/i, tiktok: /tiktok/i, youtube: /youtube|shorts/i }
  for (const s of autocomplete || []) {
    const text = String(s).toLowerCase()
    const hint = platformHints[platform]?.test(text)
    const tokens = tokenize(text)
    for (const t of derived) if (tokens.includes(t) || text.includes('#' + t)) add(t, hint ? 2.4 : 0.8, hint ? `autocomplete_${platform}` : 'autocomplete')
    if (hint) {
      const hash = text.match(/#([a-z][a-z0-9_]{1,29})/g) || []
      hash.forEach(h => add(h, 1.5, `autocomplete_${platform}`))
    }
  }
  if (platform === 'youtube') add('shorts', 3.2, 'platform_format')
  if (platform === 'tiktok') add('tiktoktaughtme', 0.2, 'platform_note') // negligible; only surfaces if nothing else
  const ranked = [...scores.values()].sort((a, b) => b.score - a.score).slice(0, 10).map(x => ({ ...x, score: Math.round(x.score * 100) / 100 }))
  if (platform === 'youtube') {
    const out = ranked.slice(0, 8)
    if (!out.some(t => t.tag === 'shorts')) {
      if (out.length >= 8) out.pop()
      out.push({ tag: 'shorts', score: 3.2, evidence: [{ source: 'platform_format' }] })
    }
    return out
  }
  return ranked.slice(0, 8)
}

// Drops channel names and generic filler tags found in YouTube descriptions so hashtag sets stay usable.
export function filterYouTubeHashtags(list, videos = []) {
  const channelKeys = videos.map(v => {
    const name = String(v.channel || '')
    return { key: name.toLowerCase().replace(/[^a-z0-9]/g, ''), tokens: tokenize(name).filter(t => t.length >= 4) }
  }).filter(c => c.key.length >= 4)
  const junk = new Set(['write', 'writing', 'tips', 'tip', 'video', 'videos', 'content', 'creator', 'follow', 'like', 'subscribe', 'viral', 'fyp', 'reels', 'more', 'new', 'day', 'life', 'love', '2024', '2025', '2026', 'tutorial', 'shorts'])
  const relevant = /(testimonial|proof|customer|client|review|case|story|success|business|marketing|social|brand|growth|sales|trust|founder|smallbiz|ugc|form|feedback|quote)/
  return (list || []).filter(h => {
    const tag = String(h.tag || '').toLowerCase()
    if (!tag || junk.has(tag) || !relevant.test(tag)) return false
    if (channelKeys.some(c => c.key === tag || (c.tokens.length >= 2 && c.tokens.every(t => tag.includes(t))))) return false
    if (/(interiors|minutes|academy|official|channel|podcast|vlog|brand|agency|studio)$/.test(tag)) return false
    return true
  })
}

export function buildCaptionGuidance(topTitles, suggestions) {
  const titleStats = analyzeTitlePatterns(topTitles || [])
  const questionSuggestions = (suggestions || []).filter(s => /^(how|what|why|when|which|who|can|does|do|should|is|are)\b/i.test(s))
  const formulas = {
    youtube: [
      'Title: primary keyword in the first 40 characters, under 60 characters where possible.',
      'Use one proven pattern from the research: how-to, number list, mistake warning, or question.',
      'First two description lines repeat the promise + keyword; add CTA link and 3 researched hashtags including #shorts.',
    ],
    tiktok: [
      'Line 1: 3-7 word hook that names the problem or outcome; no greetings or slow intros.',
      'Line 2: one concrete promise or takeaway; keep the full caption under 150 characters.',
      '3-5 researched hashtags mixing one broad, two niche, one format tag.',
    ],
    instagram: [
      'Line 1: scroll-stopping hook using a question or bold but truthful claim.',
      'Line 2-3: specific takeaway; add one save/share CTA.',
      '5-8 researched hashtags mixing broad, niche, and topic tags; avoid banned/irrelevant tags.',
    ],
  }
  return {
    titlePatterns: titleStats.patterns,
    commonPhrases: titleStats.phrases,
    questionHooks: questionSuggestions.slice(0, 8),
    formulas,
    guidelines: [
      'No fabricated stats, customers, awards, or guarantees in hooks or captions.',
      'Ground every caption claim in the product fact sheet; demo/testimonial content must be labelled fictional.',
      'Match platform intent: YouTube titles prioritize search keywords; TikTok/Instagram prioritize the first-line hook and save/share.',
      'Hashtags: 3-5 on TikTok/YouTube Shorts, 5-8 on Instagram; mix broad + niche tags and reuse only tags supported by research or the account fact base.',
    ],
  }
}

function localKnowledge() {
  const out = []
  try {
    const facts = JSON.parse(readFileSync(path.join(STUDIO_DIR, 'data', 'facts.json'), 'utf8'))
    out.push({ path: 'videos/studio/data/facts.json', facts: (facts.verifiedFacts || []).slice(0, 10) })
  } catch {}
  try {
    const brand = JSON.parse(readFileSync(path.join(STUDIO_DIR, 'data', 'brand.json'), 'utf8'))
    out.push({ path: 'videos/studio/data/brand.json', voice: brand.voice?.personality || '', palette: brand.palette || {} })
  } catch {}
  try {
    const topics = loadTopicsFile()
    out.push({ path: 'videos/studio/data/topics.json', accounts: Object.keys(topics.ideas || {}) })
  } catch {}
  return out
}

function fillTemplate(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '')
}

async function aiSynthesis({ cfg, topic, keywordResearch, hashtags, captions, ytVideos }) {
  const prompt = [
    'You are the research lead for a short-form video + SEO blog studio. Synthesize the raw research below into a compact JSON strategy. Return ONLY JSON, no markdown.',
    'Keys: searchIntent (string), painPoints (array 4-6 strings), angles (array 4-6 concrete content angles), contentGaps (array 2-5 strings), captionHooks (array 5-8 caption/title hooks, no fabricated stats), hashtagStrategy (array 3-5 short rules), titlePatterns (array 3-5 recommended title patterns), keyFactsToUse (array 3-6 product facts only).',
    `Topic keyword: ${topic.keyword}. Working title: ${topic.title}. Angle: ${topic.angle}.`,
    `Related searches: ${keywordResearch.relatedKeywords.slice(0, 18).map(k => k.term).join('; ')}`,
    `Questions: ${keywordResearch.questions.slice(0, 14).join(' | ')}`,
    `Top YouTube titles: ${(ytVideos || []).slice(0, 10).map(v => v.title).join(' | ')}`,
    `Candidate hashtags: ${Object.entries(hashtags || {}).map(([p, arr]) => p + ': ' + (arr || []).map(x => x.tag).join(' ')).join('; ')}`,
    guardrailPrompt(),
    'Only summarize the raw research above; never invent competitor names, statistics, review counts, customer names, or quotes.',
  ].join('\n')
  const data = await askJson(prompt, { cfg, timeoutMs: cfg.ai?.timeoutMs })
  if (!data) return null
  const arr = v => Array.isArray(v) ? v.map(String).filter(Boolean).slice(0, 8) : []
  const syn = {
    searchIntent: String(data.searchIntent || '').slice(0, 200),
    painPoints: arr(data.painPoints), angles: arr(data.angles), contentGaps: arr(data.contentGaps),
    captionHooks: arr(data.captionHooks), hashtagStrategy: arr(data.hashtagStrategy),
    titlePatterns: arr(data.titlePatterns), keyFactsToUse: arr(data.keyFactsToUse), source: 'ai',
  }
  return syn.searchIntent || syn.angles.length ? syn : null
}

function deterministicSynthesis({ topic, keywordResearch, hashtags, captions, ytVideos }) {
  const kw = topic.keyword.toLowerCase()
  const intent = /^how\b|tips|guide|examples|questions/.test(kw) ? 'informational: reader wants a practical, step-by-step answer they can apply immediately' : /vs\b|best|review/.test(kw) ? 'commercial investigation: reader compares options before acting' : 'informational: reader is looking for a clear explanation plus actionable steps'
  const questions = keywordResearch.questions.slice(0, 6)
  const painPoints = questions.map(q => `Reader asks: ${q}`)
  if (painPoints.length < 3) painPoints.push('Not sure what to ask customers without sounding pushy', 'Wants proof that is honest and easy to publish', 'Needs a repeatable routine instead of a one-off campaign')
  const titleTokens = new Set((ytVideos || []).flatMap(v => tokenize(v.title)))
  const gaps = questions.filter(q => !tokenize(q).every(t => titleTokens.has(t))).slice(0, 4).map(q => `Weak coverage on YouTube: "${q}"`)
  const patterns = captions.titlePatterns.slice(0, 4).map(p => p.pattern)
  return {
    searchIntent: intent,
    painPoints: painPoints.slice(0, 6),
    angles: [
      `Step-by-step guide answering "${topic.keyword}"`,
      `Common mistakes when handling ${topic.keyword}`,
      `Concrete checklist / example for ${topic.keyword}`,
      `FAQ-style short video built from top search questions`,
    ],
    contentGaps: gaps.length ? gaps : [`Few result titles directly target "${topic.keyword}" with a concrete how-to promise`],
    captionHooks: [...captions.questionHooks.slice(0, 4), ...questions.filter(q => !captions.questionHooks.includes(q)).slice(0, 4)].slice(0, 8),
    hashtagStrategy: [
      'Lead with one broad category tag plus two niche topic tags; add a format tag only on YouTube (#shorts).',
      'Use 3-5 hashtags on TikTok/YouTube, 5-8 on Instagram; keep tags relevant to the specific video, not generic spam.',
      'Rotate tags by topic; do not reuse an identical tag block on every post.',
    ],
    titlePatterns: patterns.length ? patterns : ['how-to', 'question', 'tips-and-tricks'],
    keyFactsToUse: ['One shareable form link', 'Every submission pending until moderated', 'One-line Shadow DOM embed', 'Cookieless aggregate counters', 'Public beta unlocks Pro-level features free, billing not wired'],
    source: 'deterministic',
  }
}

function buildMarkdown(d) {
  const lines = []
  lines.push(`# Research dossier — ${d.date}`)
  lines.push('')
  lines.push(`Topic: **${d.topic.title}**`)
  lines.push(`Primary keyword: **${d.topic.keyword}**`)
  lines.push(`Generated: ${d.generatedAt} · duration ${d.durationMs}ms · source ${d.status}`)
  lines.push('')
  lines.push('## Synthesis')
  lines.push(`- Search intent: ${d.synthesis.searchIntent}`)
  lines.push(`- Pain points: ${d.synthesis.painPoints.join(' · ')}`)
  lines.push(`- Angles: ${d.synthesis.angles.join(' · ')}`)
  lines.push(`- Content gaps: ${d.synthesis.contentGaps.join(' · ')}`)
  lines.push(`- Caption hooks: ${d.synthesis.captionHooks.join(' · ')}`)
  lines.push(`- Hashtag strategy: ${d.synthesis.hashtagStrategy.join(' · ')}`)
  lines.push(`- Title patterns: ${d.synthesis.titlePatterns.join(', ')}`)
  lines.push('')
  lines.push('## Keyword & question research')
  lines.push(`Autocomplete queries run: ${d.keywordResearch.queries.length} · suggestions collected: ${d.keywordResearch.suggestionCount} (off-topic suggestions dropped: ${d.keywordResearch.droppedSuggestions || 0})`)
  lines.push('')
  lines.push('Top related searches:')
  for (const k of d.keywordResearch.relatedKeywords.slice(0, 16)) lines.push(`- ${k.term} (seen in ${k.count} suggestion lists)`)
  lines.push('')
  lines.push('Questions people search:')
  for (const q of d.keywordResearch.questions.slice(0, 16)) lines.push(`- ${q}`)
  lines.push('')
  lines.push('## YouTube research')
  for (const q of d.youtube.queries) {
    lines.push(`### Query: ${q.query}`)
    for (const v of q.videos.slice(0, 8)) lines.push(`- ${v.title} — ${v.channel} · ${v.viewsLabel || v.views + ' views'}${v.published ? ' · ' + v.published : ''} (${v.url})`)
    if (!q.videos.length) lines.push('- (no results captured)')
    lines.push('')
  }
  lines.push(`YouTube descriptions fetched: ${d.youtube.descriptionsFetched}`)
  lines.push(`Hashtags observed in descriptions: ${d.youtube.hashtags.map(h => `#${h.tag}×${h.count}`).join(', ') || '(none)'}`)
  lines.push('')
  lines.push('## Caption & hook research')
  for (const p of d.captions.titlePatterns) lines.push(`- pattern \`${p.pattern}\`: ${p.count}/${d.captions.titleCount || '?'} titles (${(p.share * 100).toFixed(0)}%) — e.g. ${p.examples[0]}`)
  lines.push(`- common title phrases: ${d.captions.commonPhrases.map(p => p.phrase).join(', ') || '(none repeated)'}`)
  lines.push(`- question hooks: ${d.captions.questionHooks.join(' | ') || '(none captured)'}`)
  lines.push('')
  lines.push('Platform caption formulas:')
  for (const [platform, rules] of Object.entries(d.captions.formulas)) { lines.push(`- **${platform}**`); for (const r of rules) lines.push(`  - ${r}`) }
  lines.push('')
  lines.push('## Hashtag research')
  lines.push('Scores are additive evidence points (YouTube description occurrences, account seed tags, autocomplete matches, keyword derivation), not search volume; TikTok/Instagram do not publish public hashtag volumes in this pipeline.')
  for (const [platform, tags] of Object.entries(d.hashtags.general)) {
    lines.push(`### ${platform}`)
    for (const t of tags) lines.push(`- #${t.tag} (score ${t.score}) — ${t.evidence.map(e => e.source).join(', ')}`)
    lines.push('')
  }
  for (const [accountId, acc] of Object.entries(d.accounts)) {
    lines.push(`### Account ${accountId}`)
    lines.push(`Seeds: ${acc.seeds.join(', ')}`)
    for (const [platform, tags] of Object.entries(acc.hashtags)) lines.push(`- ${platform}: ${tags.map(t => '#' + t.tag).join(' ')}`)
    lines.push('')
  }
  lines.push('## Sources & errors')
  for (const s of d.sources) lines.push(`- ${s.type}: ${s.url || s.query || s.path}${s.ok === false ? ' (failed)' : ''}`)
  if (d.errors.length) { lines.push(''); lines.push('Errors:'); for (const e of d.errors) lines.push(`- ${e}`) }
  lines.push('')
  return lines.join('\n')
}

export async function researchDay({ dateKey: dk, cfg = loadConfig(), force = false, stateFile = REGISTRY_FILE, timeoutMs = null, topicOverride = null, storageKey = null, progressRange = null } = {}) {
  const dateKey = dk || dateKeyAt(new Date(), cfg.timezone)
  const key = storageKey || dateKey
  const file = path.join(STATE_RESEARCH_DIR, `${key}.json`)
  const started = Date.now()
  const topics = loadTopicsFile().blog
  const perDay = cfg.daily?.blogPosts || 4
  const topic = topicOverride || topicForSlot(topics, dateKey, 0, perDay)
  const [pFrom, pTo] = progressRange || [0, 100]
  const mapPct = p => Math.round(pFrom + ((pTo - pFrom) * p) / 100)
  const rp = (pct, patch = {}) => stage('research', { ...patch, percent: mapPct(pct) })
  if (!force) {
    const cached = readJson(file, null)
    if (cached && cached.topic && cached.synthesis && cached.topic.keyword === topic.keyword) {
      stage('research', { percent: pTo, detail: `memakai dossier cache ${key} (${cached.status}, ${cached.keywordResearch?.suggestionCount || 0} saran, ${cached.youtube?.topVideos?.length || 0} video)` })
      return cached
    }
  }
  const T = timeoutMs || cfg.research?.timeoutMs || 12000
  const errors = [], sources = []

  const reseed = cfg.research?.accounts || {}
  const seedQueries = []
  const addQuery = q => { q = String(q || '').trim(); if (q && !seedQueries.includes(q)) seedQueries.push(q) }
  for (const q of [topic.keyword, `${topic.keyword} examples`, `${topic.keyword} tips`, `${topic.keyword} mistakes`, `${topic.keyword} checklist`, `best ${topic.keyword}`, `${topic.keyword} for small business`, `${topic.keyword} questions`, `${topic.keyword} captions`, `${topic.keyword} hashtags`, `instagram hashtags ${topic.keyword}`, `tiktok hashtags ${topic.keyword}`, `youtube shorts ${topic.keyword}`]) addQuery(q)
  for (const [accId, rc] of Object.entries(reseed)) {
    for (const seed of rc.seeds || []) {
      addQuery(seed)
      addQuery(`${seed} tips`)
      addQuery(`how to ${seed}`)
      addQuery(`${seed} mistakes`)
      addQuery(`instagram hashtags ${seed}`)
      addQuery(`tiktok ${seed} caption`)
    }
  }

  rp(3, { status: 'running', detail: `"${topic.keyword}" · ${seedQueries.length} query autocomplete paralel` })

  // Stage 1: Google web autocomplete in parallel.
  const suggestResults = await Promise.allSettled(seedQueries.map(async q => ({ q, suggestions: await googleSuggest(q, T) })))
  const suggestedByQuery = {}
  for (const r of suggestResults) {
    if (r.status === 'fulfilled') {
      suggestedByQuery[r.value.q] = r.value.suggestions
      sources.push({ type: 'google_suggest', query: r.value.q, url: 'suggestqueries.google.com', ok: true })
    } else { errors.push('suggest failed: ' + String(r.reason).slice(0, 120)) }
  }
  // Keep autocomplete suggestions on-topic: must share a niche/content token with the topic or account seeds.
  const relevanceVocab = new Set([
    ...tokenize(topic.keyword),
    ...Object.values(reseed).flatMap(rc => (rc.seeds || []).flatMap(tokenize)),
    'testimonial', 'testimonials', 'socialproof', 'customer', 'customers', 'client', 'clients', 'feedback', 'quote', 'quotes', 'proof', 'testimonialtips', 'customerstories',
  ])
  for (const generic of ['software', 'tips', 'examples', 'free', 'best', 'tool', 'tools', 'app', 'service', 'online', 'top', 'small', 'business', 'how', 'make', 'guide', 'template', 'format']) relevanceVocab.delete(generic)
  const queriesToSuggestions = {}
  let droppedSuggestions = 0
  for (const [q, list] of Object.entries(suggestedByQuery)) {
    queriesToSuggestions[q] = list.filter(s => {
      const ok = tokenize(s).some(t => relevanceVocab.has(t))
      if (!ok) droppedSuggestions++
      return ok
    })
  }
  const keywordResearch = deriveKeywords(queriesToSuggestions)
  keywordResearch.droppedSuggestions = droppedSuggestions
  const allSuggestions = [...new Set(Object.values(queriesToSuggestions).flat())]
  rp(25, { detail: `autocomplete: ${allSuggestions.length} saran relevan dari ${seedQueries.length} query` })

  // Stage 2: YouTube search + descriptions (platform-grounded research).
  const ytQueries = [topic.keyword, `${topic.keyword} shorts`]
  for (const [accId, rc] of Object.entries(reseed)) for (const seed of (rc.seeds || []).slice(0, 2)) ytQueries.push(seed)
  ytQueries.push(`${topic.keyword} tips`)
  const uniqueYtQueries = [...new Set(ytQueries)].slice(0, 8)
  rp(32, { detail: `mencari ${uniqueYtQueries.length} query di YouTube` })
  const ytSearchResults = await Promise.allSettled(uniqueYtQueries.map(async q => {
    const html = await fetchText(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=en&gl=US`, { timeoutMs: T })
    return { q, videos: html ? parseYouTubeVideos(html, 10) : [], ok: !!html }
  }))
  const ytQueriesOut = []
  for (const r of ytSearchResults) {
    if (r.status === 'fulfilled') {
      ytQueriesOut.push({ query: r.value.q, videos: r.value.videos })
      sources.push({ type: 'youtube_search', query: r.value.q, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(r.value.q)}`, ok: r.value.ok })
      if (!r.value.ok) errors.push('youtube search failed: ' + r.value.q)
    } else errors.push('youtube search error: ' + String(r.reason).slice(0, 120))
  }
  const seenVideo = new Set()
  const topVideos = ytQueriesOut.flatMap(q => q.videos).filter(v => { if (seenVideo.has(v.videoId)) return false; seenVideo.add(v.videoId); return true }).sort((a, b) => b.views - a.views).slice(0, 30)
  rp(55, { detail: `YouTube: ${topVideos.length} video ditemukan, mengambil deskripsi` })
  // Sample both the most-viewed and the most recent uploads so hashtag/caption evidence is not all legacy video.
  function recencyDays(v) {
    const m = /(\d+)\s+(second|minute|hour|day|week|month|year)/i.exec(v.published || '')
    if (!m) return 9999
    const mult = { second: 1 / 86400, minute: 1 / 1440, hour: 1 / 24, day: 1, week: 7, month: 30, year: 365 }[m[2].toLowerCase()] || 1
    return Number(m[1]) * mult
  }
  const byViews = [...topVideos].sort((a, b) => b.views - a.views).slice(0, 2)
  const byRecent = [...topVideos].filter(v => !byViews.includes(v)).sort((a, b) => recencyDays(a) - recencyDays(b)).slice(0, 4)
  const descriptionTargets = [...byViews, ...byRecent]
  const descResults = await Promise.allSettled(descriptionTargets.map(async v => {
    const html = await fetchText(`https://www.youtube.com/watch?v=${v.videoId}&hl=en`, { timeoutMs: T })
    return { v, html, ...extractYouTubeWatchInfo(html) }
  }))
  const ytHashtagCounts = new Map()
  let descriptionsFetched = 0, descriptionsWithHashtags = 0
  for (const r of descResults) {
    if (r.status !== 'fulfilled' || !r.value.html) continue
    descriptionsFetched++
    const desc = r.value.description || ''
    const tags = extractHashtags(desc)
    if (tags.size) descriptionsWithHashtags++
    for (const [tag, c] of tags) ytHashtagCounts.set(tag, (ytHashtagCounts.get(tag) || 0) + c)
    r.value.v.description = desc.slice(0, 1200)
    r.value.v.hashtags = [...tags.keys()]
    r.value.v.researched = true
    sources.push({ type: 'youtube_video', url: r.value.v.url, query: r.value.v.title, ok: true })
  }
  const youtubeHashtagsRaw = [...ytHashtagCounts.entries()].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count).slice(0, 40)
  const youtubeHashtags = filterYouTubeHashtags(youtubeHashtagsRaw, topVideos)
  rp(70, { detail: `deskripsi diambil: ${descriptionsFetched}, hashtag relevan: ${youtubeHashtags.length}` })

  // Stage 3: caption / hook research from titles + autocomplete.
  const captions = buildCaptionGuidance(topVideos.map(v => v.title), allSuggestions)
  captions.titleCount = topVideos.length
  captions.researchedTitles = topVideos.slice(0, 12).map(v => ({ title: v.title, views: v.views, channel: v.channel, url: v.url }))

  // Stage 4: hashtag ranking per platform + per account.
  const ytCountsObj = Object.fromEntries(youtubeHashtags.map(h => [h.tag, h.count]))
  const hashtags = { general: {} }
  for (const platform of ['youtube', 'tiktok', 'instagram']) hashtags.general[platform] = rankHashtags({ keyword: topic.keyword, seeds: seedQueries.slice(0, 6), baseHashtags: [], ytHashtags: ytCountsObj, autocomplete: allSuggestions, platform })
  const accounts = {}
  for (const account of cfg.accounts) {
    const rc = reseed[account.id] || {}
    const base = rc.baseHashtags || []
    const seeds = rc.seeds || []
    const platformTags = {}
    for (const platform of account.platforms || ['youtube', 'tiktok', 'instagram']) {
      platformTags[platform] = rankHashtags({ keyword: topic.keyword, seeds: [...seeds, account.angle || ''], baseHashtags: base, ytHashtags: ytCountsObj, autocomplete: allSuggestions, platform }).slice(0, 8)
    }
    accounts[account.id] = { seeds, baseHashtags: base, hashtags: platformTags }
  }

  rp(82, { detail: `menganalisis ${topVideos.length} judul + caption, meranking hashtag per platform` })
  // Stage 5: synthesis (AI if reachable, deterministic otherwise).
  rp(88, { detail: cfg.ai?.enabled ? 'sintesis temuan (AI bila tersedia)' : 'sintesis temuan deterministik' })
  let synthesis = await aiSynthesis({ cfg, topic, keywordResearch, hashtags: hashtags.general, captions, ytVideos: topVideos })
  if (!synthesis) synthesis = deterministicSynthesis({ topic, keywordResearch, hashtags: hashtags.general, captions, ytVideos: topVideos })
  rp(96, { detail: `sintesis ${synthesis.source}, menyimpan dossier` })

  const dossier = {
    date: dateKey, storageKey: key, generatedAt: new Date().toISOString(), durationMs: Date.now() - started,
    status: topVideos.length || allSuggestions.length ? 'researched' : 'degraded-local',
    topic: { keyword: topic.keyword, title: topic.title, meta: topic.meta, angle: topic.angle },
    sources, errors,
    keywordResearch,
    youtube: { queries: ytQueriesOut, topVideos, hashtags: youtubeHashtags, descriptionsFetched, descriptionsWithHashtags },
    captions,
    hashtags,
    accounts,
    synthesis,
    localKnowledge: localKnowledge(),
  }
  if (!sources.some(s => s.ok)) {
    errors.push('all network research sources failed; content will rely on local topic bank and must be reviewed')
  }
  mkdirSync(STATE_RESEARCH_DIR, { recursive: true })
  writeJson(file, dossier)
  mkdirSync(RESEARCH_DIR, { recursive: true })
  const reportPath = path.join(RESEARCH_DIR, `${key}.md`)
  writeFileSync(reportPath, buildMarkdown(dossier))
  rp(100, { detail: `"${topic.keyword}" · ${allSuggestions.length} saran · ${topVideos.length} video · laporan ${key}.md siap` })
  log('research.done', { date: dateKey, key, keyword: topic.keyword, durationMs: dossier.durationMs, suggestions: allSuggestions.length, ytVideos: topVideos.length, ytDescriptions: descriptionsFetched, hashtags: youtubeHashtags.length, synthesis: synthesis.source, errors: errors.length })
  return dossier
}

// Cached or fresh dossier for consumers. Never throws; returns null when research is disabled and no cache exists.
export async function ensureResearch({ dateKey, cfg = loadConfig(), force = false, topicOverride = null, storageKey = null, progressRange = null } = {}) {
  if (!cfg.research?.enabled) return readJson(path.join(STATE_RESEARCH_DIR, `${storageKey || dateKey}.json`), null)
  try {
    return await researchDay({ dateKey, cfg, force, topicOverride, storageKey, progressRange })
  } catch (err) {
    log('research.failed', { date: dateKey, key: storageKey || dateKey, error: String(err?.message || err).slice(0, 300) })
    return readJson(path.join(STATE_RESEARCH_DIR, `${storageKey || dateKey}.json`), null)
  }
}

// One deep-research dossier per blog slot for the day (slot 0 is also the video/account dossier).
export async function ensureDailyResearch({ dateKey, cfg = loadConfig(), force = false } = {}) {
  const count = cfg.daily?.blogPosts || 4
  const topics = loadTopicsFile().blog
  const out = []
  for (let slot = 0; slot < count; slot++) {
    const topic = topicForSlot(topics, dateKey, slot, count)
    const key = researchKey(dateKey, slot)
    stage('research', { status: 'running', percent: Math.round((slot / count) * 100), detail: `riset artikel ${slot + 1}/${count}: "${topic.keyword}"` })
    const dossier = await ensureResearch({ dateKey, cfg, force, topicOverride: topic, storageKey: key, progressRange: [(slot / count) * 100, ((slot + 1) / count) * 100] })
    out.push(dossier)
  }
  stage('research', { percent: 100, detail: `${out.filter(Boolean).length}/${count} dossier riset siap: ${topicsForDate(topics, dateKey, count).map(t => t.keyword).join(' · ')}` })
  return out
}

export function hashtagsForPlatform(research, accountId, platform) {
  const tags = research?.accounts?.[accountId]?.hashtags?.[platform] || research?.hashtags?.general?.[platform] || []
  return tags.map(t => t.tag).filter(Boolean)
}

export function researchDigest(research, accountId = null) {
  if (!research) return ''
  const syn = research.synthesis || {}
  const acc = accountId ? research.accounts?.[accountId] : null
  const lines = [
    `Research date: ${research.date} (${research.status}); primary keyword: "${research.topic?.keyword}".`,
    `Search intent: ${syn.searchIntent || 'n/a'}.`,
    `Related searches: ${(research.keywordResearch?.relatedKeywords || []).slice(0, 14).map(k => k.term).join('; ')}`,
    `Questions: ${(research.keywordResearch?.questions || []).slice(0, 10).join(' | ')}`,
    `Top YouTube titles: ${(research.youtube?.topVideos || []).slice(0, 8).map(v => `${v.title} (${v.viewsLabel || v.views} views)`).join(' | ')}`,
    `Title patterns: ${(research.captions?.titlePatterns || []).map(p => `${p.pattern} ${p.count}/${research.captions?.titleCount || '?'}`).join(', ')}`,
    `Caption hooks to consider: ${(syn.captionHooks || []).slice(0, 8).join(' | ')}`,
    `Content gaps: ${(syn.contentGaps || []).join(' | ')}`,
    `Angles: ${(syn.angles || []).join(' | ')}`,
    `Caption formulas: ${Object.entries(research.captions?.formulas || {}).map(([p, arr]) => p + ': ' + arr.join(' ')).join(' || ')}`,
    accountId && acc ? `Account ${accountId} hashtags: ${Object.entries(acc.hashtags || {}).map(([p, arr]) => p + '=' + arr.map(x => '#' + x.tag).join(' ')).join('; ')}` : '',
    `YouTube hashtag evidence: ${(research.youtube?.hashtags || []).slice(0, 12).map(h => '#' + h.tag + '×' + h.count).join(' ')}`,
    `Hashtag rules: ${(syn.hashtagStrategy || []).join(' ')}`,
    `Product facts allowed: ${(syn.keyFactsToUse || []).join('; ')}`,
  ]
  return lines.filter(Boolean).join('\n')
}

export const RESEARCH_PATHS = { RESEARCH_DIR, STATE_RESEARCH_DIR }
