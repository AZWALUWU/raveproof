// Product truth + brand guardrails synced from marketing context; shared by research, blog, video and validation.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { STUDIO_DIR } from './util.mjs'

const readData = name => JSON.parse(readFileSync(path.join(STUDIO_DIR, 'data', name), 'utf8'))
export const FACTS = readData('facts.json')
export const BRAND = readData('brand.json')
export const SOCIAL_HOOKS = readData('social-hooks.json')

// Claims scan adapted from marketing/tools/qa.mjs plus studio's earlier bans.
const CLAIM_RULES = [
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
  ['AI-written reviews claim', /\b(ai[- ]generated testimonials|write reviews for you)\b/i],
  ['number-one superlative', /(?:^|\s)#1\b|\bbest in the world\b/i],
  ['unlimited plan (legacy)', /\bunlimited plan\b/i],
]
const NEGATION = /\b(no|not|never|don'?t|doesn'?t|isn'?t|without|avoid|avoiding|rather than|is not|are not|fake|banned|do not|won'?t|will not|refuse)\b[^.!?\n]{0,40}$/i

export function scanClaims(text) {
  const s = String(text || '')
  const hits = []
  for (const [rule, re] of CLAIM_RULES) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g')
    for (const m of s.matchAll(g)) {
      const before = s.slice(Math.max(0, m.index - 60), m.index)
      if (NEGATION.test(before)) continue
      hits.push({ rule, match: m[0] })
    }
  }
  return hits
}

export function bannedWordsIn(text) {
  const s = String(text || '').toLowerCase()
  return (BRAND.voice?.avoidWords || []).filter(w => w.length > 3 && s.includes(w.toLowerCase()))
}

export function factsPrompt() {
  return FACTS.verifiedFacts.map(f => `- ${f}`).join('\n')
}

export function brandPrompt() {
  return [
    `Voice: ${BRAND.voice.personality}`,
    `Style rules: ${(BRAND.voice.style || []).join(' ')}`,
    `Prefer words: ${(BRAND.voice.preferredWords || []).slice(0, 18).join(', ')}.`,
    `Avoid words/phrases: ${(BRAND.voice.avoidWords || []).join(', ')}.`,
  ].join('\n')
}

export function guardrailPrompt() {
  return [
    brandPrompt(),
    '\nVerified product facts you may use (do not invent others):',
    factsPrompt(),
    `\nBeta statement: ${FACTS.betaStatement}`,
    `\nNever publish (red claims): ${FACTS.redClaims.join(' ')}`,
    '\nNever use these claims/patterns: free forever, guaranteed outcomes, trusted-by counts, invented user counts, GDPR/CCPA compliant, unlimited plans, unhackable/100% secure, script size claims, multiplier promises, replacement claims (Trustpilot/Google Reviews/Senja/Testimonial.to/Famewall), billing date promises, "no cookies anywhere", AI-generated testimonials, #1/best in the world. Use plain hyphens or commas, no em dashes.',
  ].join('\n')
}
