// UTM builder adapted from marketing/tools/utm.mjs with taxonomy used by the studio's platforms.
const SOURCES = new Set(['youtube', 'tiktok', 'instagram', 'linkedin', 'x', 'threads', 'newsletter', 'email', 'community', 'launch', 'directory', 'referral', 'qr', 'producthunt', 'reddit', 'hackernews', 'indiehackers', 'peerlist', 'github'])
const MEDIUMS = new Set(['video', 'social', 'social-organic', 'short', 'reel', 'email', 'community', 'launch', 'referral', 'newsletter', 'bio', 'qr', 'directory', 'cta'])
const kebab = v => /^[a-z0-9][a-z0-9-]*$/.test(String(v || ''))

export function buildUtm(baseUrl, pathname = '/', { source, medium, campaign, content, term } = {}) {
  for (const [k, v] of Object.entries({ source, medium, campaign, content })) {
    if (!kebab(v)) throw new Error(`utm ${k} must be lowercase kebab-case: ${v}`)
  }
  const base = String(baseUrl || '').replace(/\/+$/, '')
  if (!/^https?:\/\//.test(base)) throw new Error('baseUrl must be http(s)')
  const url = new URL(pathname.startsWith('/') ? pathname : '/' + pathname, base + '/')
  const params = { utm_source: source, utm_medium: medium || 'social', utm_campaign: campaign, utm_content: content }
  if (term) params.utm_term = term
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  return url.toString()
}

export function platformMedium(platform) {
  return platform === 'youtube' ? 'short' : platform === 'instagram' ? 'reel' : platform === 'tiktok' ? 'video' : 'social'
}

export function campaignSlug(dateKey, slugOrId) {
  const clean = String(slugOrId || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)
  return `${dateKey}-${clean || 'post'}`
}

export const UTM_TAXONOMY = { sources: [...SOURCES], mediums: [...MEDIUMS] }
