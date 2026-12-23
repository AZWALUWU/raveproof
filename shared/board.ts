export const DAY = 86_400_000
export const DEFAULT_ACCENT = '#FF3D6E'
export const BETA_MODE = true
export const MAX_TAGS = 6
export const MAX_TAG_LENGTH = 24

export type PlanKey = 'free' | 'pro' | 'agency'
export type ThemeKey = 'light' | 'midnight' | 'editorial' | 'sunset'
export type EventType = 'wall_view' | 'widget_load' | 'cta_click' | 'form_view' | 'form_submit'

export const PLAN_KEYS: readonly PlanKey[] = ['free', 'pro', 'agency']
export const THEME_KEYS: readonly ThemeKey[] = ['light', 'midnight', 'editorial', 'sunset']
export const EVENT_TYPES: readonly EventType[] = ['wall_view', 'widget_load', 'cta_click', 'form_view', 'form_submit']

export type Plan = {
  name: string
  price: number
  blurb: string
  walls: number
  forms: number
  testimonials: number
  themes: readonly ThemeKey[]
  hideBranding: boolean
  video: boolean
  features: readonly string[]
}

export const WALL_THEMES: readonly { key: ThemeKey; label: string; blurb: string; plan: PlanKey }[] = [
  { key: 'light', label: 'Daylight', blurb: 'Warm cream page with crisp white cards.', plan: 'free' },
  { key: 'midnight', label: 'Midnight', blurb: 'Deep aubergine with glowing accents.', plan: 'pro' },
  { key: 'editorial', label: 'Editorial', blurb: 'Serif pull-quotes on soft paper.', plan: 'pro' },
  { key: 'sunset', label: 'Sunset', blurb: 'Peach-to-lilac gradient with bold cards.', plan: 'agency' },
]

export const PLANS: Record<PlanKey, Plan> = {
  free: {
    name: 'Free', price: 0, blurb: 'For your first testimonials.', walls: 1, forms: 1, testimonials: 25,
    themes: ['light'], hideBranding: false, video: false,
    features: ['1 wall of love', '1 collection form', 'Up to 25 testimonials', 'Daylight theme', 'Hosted wall page', 'Basic analytics'],
  },
  pro: {
    name: 'Pro', price: 19, blurb: 'For creators and growing teams.', walls: 5, forms: 5, testimonials: 250,
    themes: ['light', 'midnight', 'editorial'], hideBranding: true, video: true,
    features: ['5 walls & 5 forms', 'Up to 250 testimonials', 'Midnight & Editorial themes', 'Video testimonials', 'Remove Raveproof branding', 'CSV + JSON export'],
  },
  agency: {
    name: 'Agency', price: 49, blurb: 'For studios running walls for clients.', walls: 25, forms: 25, testimonials: 2000,
    themes: ['light', 'midnight', 'editorial', 'sunset'], hideBranding: true, video: true,
    features: ['25 walls & 25 forms', 'Up to 2,000 testimonials', 'Every theme, incl. Sunset', 'Everything in Pro', 'Client-ready walls', 'Priority support'],
  },
}

const asPlan = (plan: string): PlanKey => ((PLAN_KEYS as readonly string[]).includes(plan) ? (plan as PlanKey) : 'free')

export function effectivePlan(plan: string): PlanKey {
  if (BETA_MODE) return plan === 'agency' ? 'agency' : 'pro'
  return asPlan(plan)
}

export const planPrice = (plan: string): number => PLANS[asPlan(plan)].price

export function canUseTheme(plan: string, theme: string): boolean {
  return PLANS[asPlan(plan)].themes.includes(theme as ThemeKey)
}
export const canUseVideo = (plan: string): boolean => PLANS[asPlan(plan)].video
export const canHideBranding = (plan: string): boolean => PLANS[asPlan(plan)].hideBranding
export const canAddWall = (plan: string, current: number): boolean => current < PLANS[asPlan(plan)].walls
export const canAddForm = (plan: string, current: number): boolean => current < PLANS[asPlan(plan)].forms
export const canAddTestimonial = (plan: string, current: number): boolean => current < PLANS[asPlan(plan)].testimonials

export function limitMessage(kind: 'walls' | 'forms' | 'testimonials' | 'theme' | 'video' | 'branding', plan: string, theme?: string): string {
  const p = asPlan(plan)
  const info = PLANS[p]
  switch (kind) {
    case 'walls':
      return `The ${info.name} plan includes ${info.walls} wall${info.walls === 1 ? '' : 's'}. Upgrade to add more.`
    case 'forms':
      return `The ${info.name} plan includes ${info.forms} form${info.forms === 1 ? '' : 's'}. Upgrade to add more.`
    case 'testimonials':
      return `The ${info.name} plan stores up to ${info.testimonials} testimonials. Upgrade to collect more.`
    case 'theme': {
      const locked = WALL_THEMES.find(t => !canUseTheme(p, t.key) && (!theme || t.key === theme)) ?? WALL_THEMES.find(t => !canUseTheme(p, t.key))
      return `The ${locked?.label ?? 'selected'} theme is available on the Pro plan and above. Upgrade to unlock it.`
    }
    case 'video':
      return 'Video testimonials are a Pro feature. Upgrade to let customers add a video link.'
    case 'branding':
      return 'Removing the Raveproof branding is a Pro feature. Upgrade to hide it.'
    default:
      return 'That feature is not included in your plan.'
  }
}

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '')
}

export function isValidSlug(value: string): boolean {
  return value.length >= 3 && value.length <= 40 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(value)
}

export function makeSlug(base: string, suffix: string): string {
  const tail = slugify(suffix).replace(/-/g, '')
  const head = slugify(base).slice(0, Math.max(0, 40 - tail.length - 1)).replace(/-+$/g, '')
  if (!tail) return head
  return head ? `${head}-${tail}` : tail.slice(0, 40)
}

export function parseTags(value: string): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const part of value.split(',')) {
    const tag = part.trim().slice(0, MAX_TAG_LENGTH)
    if (!tag) continue
    const key = tag.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(tag)
    if (out.length >= MAX_TAGS) break
  }
  return out
}

export function normalizeTags(value: string): string {
  return parseTags(value).map(t => t.toLowerCase()).sort().join(',')
}

export function firstError(result: unknown): string {
  const issues = (result as { issues?: { message?: string }[] } | null)?.issues
  return issues?.[0]?.message || 'Check the form and try again.'
}

export function normalizeHttpUrl(raw: string): string | null {
  const value = raw.trim()
  if (!value) return ''
  if (value.length > 300) return null
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(value)
  const candidate = hasScheme ? value : `https://${value}`
  try {
    const url = new URL(candidate)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') return null
    if (url.hostname === 'localhost' && url.protocol !== 'http:') return null
    const bare = /^https?:\/\/[^/?#]+\/?$/i.test(candidate)
    const path = bare ? '' : url.pathname
    return `${url.protocol}//${url.host}${path}${url.search}${url.hash}`
  } catch {
    return null
  }
}

const VIDEO_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'vimeo.com', 'www.vimeo.com', 'player.vimeo.com'])

export function normalizeVideoUrl(raw: string): string | null {
  const value = raw.trim()
  if (!value) return ''
  const normalized = normalizeHttpUrl(value)
  if (!normalized) return null
  try {
    const url = new URL(normalized)
    if (!VIDEO_HOSTS.has(url.hostname.toLowerCase())) return null
    return normalized
  } catch {
    return null
  }
}

export function initialsOf(name: string): string {
  const cleaned = name.replace(/[^\p{L}\p{N}\s,]/gu, ' ').trim()
  if (!cleaned) return '?'
  const comma = cleaned.lastIndexOf(',')
  const source = comma >= 0 ? cleaned.slice(comma + 1) : cleaned
  const words = source.split(/\s+/).filter(Boolean)
  if (!words.length) return cleaned.trim().charAt(0).toUpperCase() || '?'
  if (words.length === 1) return words[0].charAt(0).toUpperCase()
  return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase()
}

export function avatarHue(name: string): number {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0
  return Math.abs(hash) % 360
}

export const ratingLabel = (rating: number): string => `${rating} out of 5 stars`

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function monthLabel(date: string): string {
  const year = date.slice(0, 4)
  const month = Number(date.slice(5, 7)) - 1
  return `${MONTHS[month] ?? 'Jan'} ${year}`
}

export function fillTemplate(text: string, vars: Record<string, string>): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key: string) => vars[key] ?? match)
}

export function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return ''
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export type CsvTestimonial = {
  id: string; authorName: string; authorRole: string; authorCompany: string; quote: string
  rating: number; status: string; featured: number; tags: string; source: string; createdAt: number
}

export function toCsv(rows: CsvTestimonial[]): string {
  const header = ['id', 'authorName', 'authorRole', 'authorCompany', 'quote', 'rating', 'status', 'featured', 'tags', 'source', 'createdAt']
  const lines = rows.map(r => [
    r.id, r.authorName, r.authorRole, r.authorCompany, r.quote, r.rating, r.status, r.featured ? 'yes' : 'no', r.tags, r.source,
    new Date(r.createdAt).toISOString(),
  ].map(csvEscape).join(','))
  return [header.join(','), ...lines].join('\r\n')
}

export function utcDay(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10)
}

export function lastNDays(now: number, days: number): string[] {
  const out: string[] = []
  for (let i = days - 1; i >= 0; i--) out.push(utcDay(now - i * DAY))
  return out
}

export type AnalyticsRow = { day: string; type: string; count: number }
export type DaySeries = { day: string } & Record<EventType, number>

export function summarizeAnalytics(rows: AnalyticsRow[], now: number, days = 14): {
  totals: Record<EventType, number>
  series: DaySeries[]
  conversion: number
} {
  const series: DaySeries[] = lastNDays(now, days).map(day => ({
    day, wall_view: 0, widget_load: 0, cta_click: 0, form_view: 0, form_submit: 0,
  }))
  const index = new Map(series.map((row, i) => [row.day, i]))
  for (const row of rows) {
    const i = index.get(row.day)
    if (i === undefined) continue
    if ((EVENT_TYPES as readonly string[]).includes(row.type)) series[i][row.type as EventType] += row.count
  }
  const totals = { wall_view: 0, widget_load: 0, cta_click: 0, form_view: 0, form_submit: 0 }
  for (const row of series) for (const type of EVENT_TYPES) totals[type] += row[type]
  const conversion = totals.form_view > 0 ? Math.round((totals.form_submit / totals.form_view) * 100) : 0
  return { totals, series, conversion }
}
