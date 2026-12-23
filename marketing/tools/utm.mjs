#!/usr/bin/env node
// Build a UTM-tagged Raveproof marketing link.
// Usage: node marketing/tools/utm.mjs <source> <medium> <campaign> <content> [path]
// Example: node marketing/tools/utm.mjs linkedin social w02-launch-proof-without-bloat w02-li-01 /embed-demo
const BASE = 'https://raveproof.app-test2.workers.dev'
const SOURCES = new Set(['linkedin', 'x', 'instagram', 'threads', 'newsletter', 'reddit', 'indiehackers', 'hackernews', 'producthunt', 'peerlist', 'github', 'community', 'partner', 'email-launch', 'email-welcome', 'email-waitlist', 'newsletter', 'qr', 'uneed', 'startupstash', 'fazier', 'tinylaunch', 'directory'])
const MEDIUMS = new Set(['social', 'social-organic', 'email', 'community', 'launch', 'referral', 'newsletter', 'bio', 'video', 'qr', 'directory'])
const arg = name => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined }
const positional = process.argv.slice(2).filter((a, i, arr) => !a.startsWith('--') && !(i > 0 && arr[i - 1] === '--base'))
const [source, medium, campaign, content, path = '/'] = positional
if (!source || !medium || !campaign || !content) {
  console.error('Usage: node marketing/tools/utm.mjs <source> <medium> <campaign> <content> [path]')
  console.error('Sources: ' + [...SOURCES].join(', '))
  console.error('Mediums: ' + [...MEDIUMS].join(', '))
  process.exit(1)
}
if (![source, medium, campaign, content].every(v => /^[a-z0-9][a-z0-9-]*$/.test(v))) {
  console.error('Params must be lowercase kebab-case (a-z, 0-9, hyphens).'); process.exit(1)
}
if (!SOURCES.has(source)) console.error(`warn: "${source}" is not in the source taxonomy (measurement.md) — fine if intentional.`)
if (!MEDIUMS.has(medium)) console.error(`warn: "${medium}" is not in the medium taxonomy (measurement.md) — fine if intentional.`)
const base = arg('--base') || BASE
const url = new URL(path.startsWith('/') ? path : '/' + path, base)
if (!/^https?:\/\//.test(base)) { console.error('--base must be an http(s) URL'); process.exit(1) }
for (const [k, v] of Object.entries({ utm_source: source, utm_medium: medium, utm_campaign: campaign, utm_content: content })) url.searchParams.set(k, v)
console.log(url.toString())
