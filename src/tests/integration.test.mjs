import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const wrangler = 'node_modules/wrangler/bin/wrangler.js'
const testHtml = '<!doctype html><html><head><title>Raveproof</title><meta name="description" content="Default"><meta property="og:title" content="Default"><meta property="og:description" content="Default"><meta property="og:url" content="/"><meta property="og:type" content="website"></head><body><div id="root"></div></body></html>'
if (!existsSync('dist/index.html')) {
  mkdirSync('dist', { recursive: true })
  writeFileSync('dist/index.html', testHtml)
}
const persist = mkdtempSync(join(tmpdir(), 'raveproof-test-'))
const env = { ...process.env, WRANGLER_HIDE_BANNER: 'true' }
const migrate = spawnSync(process.execPath, [wrangler, 'd1', 'migrations', 'apply', 'raveproof-db', '--local', '--persist-to', persist], { encoding: 'utf8', env })
assert.equal(migrate.status, 0, migrate.stderr || migrate.stdout)
const seed = spawnSync(process.execPath, [wrangler, 'd1', 'execute', 'raveproof-db', '--local', '--file=src/db/seed/showcase.sql', '--persist-to', persist], { encoding: 'utf8', env })
assert.equal(seed.status, 0, seed.stderr || seed.stdout)

const port = 9100 + Math.floor(Math.random() * 800)
const child = spawn(process.execPath, [wrangler, 'dev', '--ip', '127.0.0.1', '--port', String(port), '--persist-to', persist], { stdio: 'ignore', env })
const base = `http://127.0.0.1:${port}`

async function call(method, path, { body, cookie, headers } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(body !== undefined ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}), ...headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let data
  try { data = JSON.parse(text) } catch { data = text }
  const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : []
  const session = setCookies.find(c => c.startsWith('raveproof_session='))
  return { status: res.status, data, headers: res.headers, text, cookie: session ? session.split(';')[0] : null, setCookies }
}

let passed = 0
function check(condition, label) {
  assert.ok(condition, label)
  passed++
}
function eq(actual, expected, label) {
  assert.equal(actual, expected, label)
  passed++
}

const email = `maya+${Date.now()}@studio.test`
const password = 'supersecret123'
let cookie = ''

try {
  // wait for dev server
  let up = false
  for (let i = 0; i < 120; i++) {
    try {
      const res = await fetch(`${base}/api/health`)
      if (res.ok) { up = true; break }
    } catch { /* not ready */ }
    await delay(500)
  }
  assert.ok(up, 'wrangler dev did not become ready')

  // ---- health & showcase wall ----
  let r = await call('GET', '/api/health')
  eq(r.status, 200, 'health 200')
  eq(r.data.ok, true, 'health ok')

  r = await call('GET', '/api/public/walls/fern-and-field')
  eq(r.status, 200, 'showcase wall 200')
  eq(r.data.wall.slug, 'fern-and-field', 'showcase wall slug')
  eq(r.data.wall.theme, 'light', 'showcase wall theme')
  eq(r.data.wall.ctaLabel, 'Book a pottery class', 'showcase CTA label')
  eq(r.data.brand.name, 'Fern & Field', 'showcase brand')
  eq(r.data.testimonials.length, 11, 'showcase has 11 approved testimonials')
  check(r.data.testimonials.every(t => !('status' in t)), 'public testimonials hide moderation fields')
  eq(r.data.testimonials[0].featured, true, 'featured testimonials come first')
  eq(r.data.branding, true, 'showcase wall keeps branding')
  eq(r.headers.get('access-control-allow-origin'), '*', 'wall endpoint sends CORS')
  eq(r.headers.get('cache-control'), 'no-store', 'wall endpoint is not cached')
  eq(r.data.wall.id, undefined, 'wall id hidden')

  r = await call('GET', '/api/public/walls/does-not-exist')
  eq(r.status, 404, 'unknown wall 404')

  r = await call('GET', '/api/public/walls/fern-and-field-stories')
  eq(r.status, 200, 'second showcase wall 200')
  eq(r.data.wall.theme, 'editorial', 'second wall uses editorial theme')

  // ---- static assets & OG injection ----
  r = await call('GET', '/w/fern-and-field')
  eq(r.status, 200, 'hosted wall route 200')
  check(r.text.includes('<title>Kind words from our studio table'), 'OG title rewritten')
  check(r.text.includes('Fern &amp; Field'), 'title escapes brand ampersand')
  check(/og:title" content="[^"]*Kind words from our studio table/.test(r.text), 'og:title rewritten')
  check(/og:description" content="[^"]*Yogyakarta/.test(r.text), 'og:description rewritten')
  check(/og:url" content="http:\/\/127\.0\.0\.1:\d+\/w\/fern-and-field"/.test(r.text), 'og:url rewritten')
  r = await call('GET', '/w/no-such-wall')
  eq(r.status, 200, 'unknown wall still serves SPA html')
  check(r.text.includes('<title>Raveproof'), 'unknown wall keeps default title')

  // ---- auth ----
  r = await call('GET', '/api/app')
  eq(r.status, 401, 'app requires auth')

  r = await call('POST', '/api/auth/register', { body: { email: 'not-an-email', password: 'short' } })
  eq(r.status, 400, 'register rejects invalid input')

  r = await call('POST', '/api/auth/register', { body: { email, password } })
  eq(r.status, 201, 'register 201')
  check(!!r.cookie, 'register sets session cookie')
  check(r.setCookies.some(c => /HttpOnly/i.test(c) && /SameSite=Lax/i.test(c)), 'session cookie is HttpOnly + SameSite=Lax')
  cookie = r.cookie

  r = await call('POST', '/api/auth/register', { body: { email, password } })
  eq(r.status, 409, 'duplicate register 409')

  r = await call('POST', '/api/auth/register', { body: { email: `x+${Date.now()}@studio.test`, password }, headers: { Origin: 'https://evil.example' } })
  eq(r.status, 403, 'cross-origin mutation blocked')

  r = await call('GET', '/api/auth/me', { cookie })
  eq(r.data.user.email, email, 'me returns user')
  eq(r.data.user.demo, false, 'me flags non-demo')

  // ---- fresh workspace state ----
  r = await call('GET', '/api/app', { cookie })
  eq(r.status, 200, 'app 200')
  eq(r.data.walls.length, 0, 'new workspace has no walls')
  eq(r.data.forms.length, 0, 'new workspace has no forms')
  eq(r.data.testimonials.length, 0, 'new workspace has no testimonials')
  eq(r.data.plan.key, 'pro', 'public beta unlocks pro')
  eq(r.data.plan.billingPlan, 'free', 'billing plan stays free during beta')
  eq(r.data.plan.beta, true, 'beta flag on')
  eq(r.data.plan.limits.walls, 5, 'pro wall limit')
  eq(r.data.analytics.series.length, 14, 'analytics has 14 days')
  eq(r.data.analytics.conversion, 0, 'no conversion yet')

  // ---- walls ----
  const wallBody = {
    title: 'Wall of Love', slug: 'maya-love', headline: 'Teams love working with Maya', subheadline: 'Notes from clients.',
    theme: 'light', accent: '#FF3D6E', showStars: true, ctaLabel: 'Work with us', ctaUrl: 'mayastudio.example/contact',
    footer: 'Maya Studio', hideBranding: false,
  }
  r = await call('POST', '/api/walls', { cookie, body: { ...wallBody, theme: 'sunset' } })
  eq(r.status, 403, 'sunset theme locked below agency')
  check(/Sunset/.test(r.data.error), 'sunset limit message names the theme')
  r = await call('POST', '/api/walls', { cookie, body: { ...wallBody, slug: 'Bad Slug!' } })
  eq(r.status, 400, 'invalid slug rejected')
  r = await call('POST', '/api/walls', { cookie, body: { ...wallBody, ctaLabel: 'Only label', ctaUrl: '' } })
  eq(r.status, 403, 'CTA label without url rejected')
  r = await call('POST', '/api/walls', { cookie, body: { ...wallBody, ctaLabel: '', ctaUrl: 'https://example.com' } })
  eq(r.status, 403, 'CTA url without label rejected')
  r = await call('POST', '/api/walls', { cookie, body: { ...wallBody, accent: 'red' } })
  eq(r.status, 400, 'invalid accent rejected')
  r = await call('POST', '/api/walls', { cookie, body: wallBody })
  eq(r.status, 201, 'wall created')
  const wallId = r.data.wall.id
  eq(r.data.wall.ctaUrl, 'https://mayastudio.example/contact', 'CTA url normalized')
  r = await call('POST', '/api/walls', { cookie, body: { ...wallBody, title: 'Dup' } })
  eq(r.status, 409, 'duplicate wall slug rejected')
  r = await call('POST', '/api/walls', { cookie, body: { ...wallBody, slug: 'fern-and-field', title: 'Taken' } })
  eq(r.status, 409, 'slug taken by showcase rejected')

  // hide-branding with pro in beta
  r = await call('PUT', `/api/walls/${wallId}`, { cookie, body: { ...wallBody, headline: 'Updated headline', hideBranding: true } })
  eq(r.status, 200, 'wall updated')
  eq(r.data.wall.headline, 'Updated headline', 'wall headline updated')
  r = await call('PUT', `/api/walls/${wallId}`, { cookie, body: { ...wallBody, slug: 'maya-love-2', accent: '#aa3300' } })
  eq(r.status, 200, 'wall slug + accent updated')
  eq(r.data.wall.accent, '#AA3300', 'accent upper-cased')
  eq(r.data.wall.hideBranding, false, 'hideBranding reset to false')

  // ---- forms ----
  const formBody = { title: 'Share your story', slug: 'maya-story', prompt: 'What did you love about working with us?', intro: 'Takes a minute.', thankYou: 'Thanks a ton!' }
  r = await call('POST', '/api/forms', { cookie, body: { ...formBody, prompt: 'x' } })
  eq(r.status, 400, 'too-short prompt rejected')
  r = await call('POST', '/api/forms', { cookie, body: formBody })
  eq(r.status, 201, 'form created')
  const formId = r.data.form.id
  r = await call('POST', '/api/forms', { cookie, body: formBody })
  eq(r.status, 409, 'duplicate form slug rejected')

  // ---- public form ----
  r = await call('GET', '/api/public/forms/maya-story')
  eq(r.status, 200, 'public form 200')
  eq(r.data.form.prompt, formBody.prompt, 'public form prompt')
  eq(r.data.allowVideo, true, 'beta allows video')
  eq(r.data.form.slug, 'maya-story', 'public form slug')
  eq(r.data.form.id, undefined, 'form id hidden')
  r = await call('GET', '/api/public/forms/nope-nope')
  eq(r.status, 404, 'unknown form 404')

  const submission = { authorName: 'Dina Kartika', authorRole: 'Founder', authorCompany: 'Kopi Senja', quote: 'Maya turned our messy brand into something customers remember.', rating: 5, videoUrl: '', website: '' }
  r = await call('POST', '/api/public/forms/maya-story/submit', { body: { ...submission, quote: 'too short' } })
  eq(r.status, 400, 'short quote rejected')
  r = await call('POST', '/api/public/forms/maya-story/submit', { body: { ...submission, rating: 9 } })
  eq(r.status, 400, 'rating out of range rejected')
  r = await call('POST', '/api/public/forms/maya-story/submit', { body: { ...submission, videoUrl: 'https://example.com/video' } })
  eq(r.status, 400, 'non-youtube video rejected')
  r = await call('POST', '/api/public/forms/maya-story/submit', { body: { ...submission, website: 'http://spam.example' } })
  eq(r.status, 201, 'honeypot returns fake success')
  r = await call('POST', '/api/public/forms/maya-story/submit', { body: submission })
  eq(r.status, 201, 'public submission accepted')
  eq(r.data.thankYou, 'Thanks a ton!', 'thank-you message returned')

  r = await call('POST', '/api/public/forms/maya-story/submit', { body: { ...submission, authorName: 'Raka', quote: 'A second glowing review for the wall.', rating: 4 } })
  eq(r.status, 201, 'second submission accepted')

  r = await call('GET', '/api/app', { cookie })
  eq(r.data.testimonials.length, 2, 'honeypot + pending counted correctly (2 stored)')
  check(r.data.testimonials.every(t => t.status === 'pending' && t.source === 'form'), 'public submissions start pending')
  const pending = r.data.testimonials.find(t => t.authorName === 'Dina Kartika')
  check(!!pending, 'submitted testimonial visible to owner')

  r = await call('GET', '/api/public/walls/maya-love-2')
  eq(r.status, 200, 'public wall 200')
  eq(r.data.testimonials.length, 0, 'pending testimonials are not public')

  // moderate
  r = await call('PATCH', `/api/testimonials/${pending.id}`, { cookie, body: { status: 'approved' } })
  eq(r.status, 200, 'patch approve 200')
  eq(r.data.testimonial.status, 'approved', 'status approved')
  r = await call('PATCH', `/api/testimonials/${pending.id}`, { cookie, body: { featured: true } })
  eq(r.status, 200, 'patch feature 200')
  eq(r.data.testimonial.featured, true, 'featured true')
  r = await call('PATCH', `/api/testimonials/${pending.id}`, { cookie, body: {} })
  eq(r.status, 400, 'empty patch rejected')
  r = await call('PATCH', `/api/testimonials/${pending.id}`, { cookie, body: { status: 'bogus' } })
  eq(r.status, 400, 'invalid status rejected')

  r = await call('GET', '/api/public/walls/maya-love-2')
  eq(r.data.testimonials.length, 1, 'approved testimonial is public')
  eq(r.data.testimonials[0].authorName, 'Dina Kartika', 'public testimonial author')
  eq(r.data.branding, true, 'branding shows on wall')

  // manual testimonial
  const manual = { authorName: 'Arif Santoso', authorRole: 'COO', authorCompany: 'Loka', quote: 'Fast, kind and sharp. Our site finally converts.', rating: 5, tags: 'Web, web, Results', videoUrl: 'https://youtu.be/abc123', status: 'approved', featured: false }
  r = await call('POST', '/api/testimonials', { cookie, body: { ...manual, videoUrl: 'https://evil.example/v' } })
  eq(r.status, 400, 'bad video host rejected on manual create')
  r = await call('POST', '/api/testimonials', { cookie, body: manual })
  eq(r.status, 201, 'manual testimonial created')
  const manualId = r.data.testimonial.id
  eq(r.data.testimonial.tags, 'results,web', 'tags normalized')
  eq(r.data.testimonial.source, 'manual', 'manual source')
  r = await call('PUT', `/api/testimonials/${manualId}`, { cookie, body: { ...manual, quote: 'Updated quote that is long enough.', rating: 4 } })
  eq(r.status, 200, 'manual testimonial updated')
  eq(r.data.testimonial.rating, 4, 'rating updated')
  r = await call('PUT', `/api/testimonials/missing-id`, { cookie, body: manual })
  eq(r.status, 404, 'missing testimonial update 404')

  // ---- analytics: exact counts for this fresh workspace ----
  await call('GET', '/api/public/walls/maya-love-2')
  r = await call('GET', '/api/public/walls/maya-love-2/embed')
  eq(r.status, 200, 'embed payload 200')
  eq(r.headers.get('access-control-allow-origin'), '*', 'embed payload CORS')
  eq(r.data.testimonials.length, 2, 'embed payload has both approved testimonials')
  r = await call('OPTIONS', '/api/public/walls/maya-love-2/embed')
  eq(r.status, 204, 'embed preflight 204')
  eq(r.headers.get('access-control-allow-methods')?.includes('GET'), true, 'preflight allows GET')
  r = await call('POST', '/api/public/walls/maya-love-2/click', { body: {} })
  eq(r.status, 200, 'click tracked')
  r = await call('GET', '/api/public/forms/maya-story')
  eq(r.status, 200, 'form view ok')

  r = await call('GET', '/api/app', { cookie })
  const totals = r.data.analytics.totals
  eq(totals.wall_view, 3, 'wall views tracked (1 earlier + 2 now)')
  eq(totals.widget_load, 1, 'widget load tracked')
  eq(totals.cta_click, 1, 'cta click tracked')
  eq(totals.form_view, 2, 'form views tracked')
  eq(totals.form_submit, 2, 'form submits tracked')
  eq(r.data.analytics.conversion, 100, 'conversion = submits / views')

  // ---- leads ----
  r = await call('POST', '/api/leads', { cookie, body: { email: 'bad', plan: 'pro' } })
  eq(r.status, 400, 'invalid lead email rejected')
  r = await call('POST', '/api/leads', { cookie, body: { email: 'maya@studio.test', plan: 'pro', note: 'Beta price lock' } })
  eq(r.status, 201, 'lead captured')
  r = await call('POST', '/api/leads', { cookie, body: { email: 'maya@studio.test', plan: 'agency', note: 'Changed mind' } })
  eq(r.status, 201, 'lead upsert works')

  // ---- export ----
  r = await call('GET', '/api/workspace/export?format=csv', { cookie })
  eq(r.status, 200, 'csv export 200')
  check((r.headers.get('content-type') || '').includes('text/csv'), 'csv content-type')
  check(r.text.startsWith('id,authorName,'), 'csv header')
  check(r.text.includes('Updated quote that is long enough.'), 'csv contains updated quote')
  check(r.text.includes('"results,web"'), 'csv escapes fields containing commas')
  r = await call('GET', '/api/workspace/export?format=json', { cookie })
  eq(r.status, 200, 'json export 200')
  eq(r.data.testimonials.length, 3, 'json export row count')

  // ---- workspace settings & password ----
  r = await call('PUT', '/api/workspace', { cookie, body: { name: 'Studio Maya', brandName: 'Maya Studio', website: 'https://maya.example', logoUrl: '', accent: '#8B5CF6' } })
  eq(r.status, 200, 'workspace updated')
  eq(r.data.workspace.brandName, 'Maya Studio', 'brand name updated')
  r = await call('PUT', '/api/workspace', { cookie, body: { name: 'X', brandName: 'Maya Studio', website: '', logoUrl: '', accent: '#8B5CF6' } })
  eq(r.status, 400, 'short workspace name rejected')

  r = await call('POST', '/api/workspace/password', { cookie, body: { currentPassword: 'wrong-password', newPassword: 'newsecret123' } })
  eq(r.status, 400, 'wrong current password rejected')
  r = await call('POST', '/api/workspace/password', { cookie, body: { currentPassword: password, newPassword: 'short' } })
  eq(r.status, 400, 'short new password rejected')
  r = await call('POST', '/api/workspace/password', { cookie, body: { currentPassword: password, newPassword: 'newsecret123' } })
  eq(r.status, 200, 'password changed')
  r = await call('POST', '/api/auth/logout', { cookie })
  eq(r.status, 200, 'logout ok')
  r = await call('POST', '/api/auth/login', { body: { email, password } })
  eq(r.status, 401, 'old password no longer works')
  r = await call('POST', '/api/auth/login', { body: { email, password: 'newsecret123' } })
  eq(r.status, 200, 'new password login works')
  cookie = r.cookie

  // ---- delete + cascade ----
  r = await call('DELETE', `/api/forms/${formId}`, { cookie })
  eq(r.status, 200, 'form deleted')
  r = await call('GET', '/api/public/forms/maya-story')
  eq(r.status, 404, 'deleted form no longer public')

  // ---- demo ----
  r = await call('POST', '/api/auth/demo')
  eq(r.status, 201, 'demo created')
  const demoCookie = r.cookie
  const demoWall = r.data.demo.wallSlug
  const demoForm = r.data.demo.formSlug
  check(Date.now() < r.data.demo.expiresAt && r.data.demo.expiresAt - Date.now() > 47 * 3600_000, 'demo expires in ~48h')
  r = await call('GET', '/api/app', { cookie: demoCookie })
  eq(r.data.workspace.isDemo, true, 'demo workspace flagged')
  eq(r.data.walls.length, 2, 'demo has 2 walls')
  eq(r.data.forms.length, 2, 'demo has 2 forms')
  eq(r.data.testimonials.length, 16, 'demo has 16 testimonials')
  eq(r.data.testimonials.filter(t => t.status === 'approved').length, 12, 'demo has 12 approved')
  eq(r.data.testimonials.filter(t => t.status === 'pending').length, 3, 'demo has 3 pending')
  eq(r.data.testimonials.filter(t => t.status === 'hidden').length, 1, 'demo has 1 hidden')
  eq(r.data.testimonials.filter(t => t.featured).length, 2, 'demo has 2 featured')
  eq(r.data.testimonials.filter(t => t.videoUrl).length, 1, 'demo has 1 video testimonial')
  check(r.data.analytics.totals.wall_view > 0 && r.data.analytics.totals.form_submit > 0, 'demo has analytics')
  eq(r.data.analytics.series.length, 14, 'demo analytics series')
  r = await call('GET', `/api/public/walls/${demoWall}`)
  eq(r.status, 200, 'demo wall public')
  eq(r.data.testimonials.length, 12, 'demo public wall shows 12 approved')
  eq(r.data.wall.ctaUrl, 'https://halcyon.example/contact', 'demo CTA link')
  r = await call('GET', `/api/public/forms/${demoForm}`)
  eq(r.status, 200, 'demo form public')
  eq(r.data.brand.name, 'Halcyon Studio', 'demo brand')
  r = await call('POST', '/api/auth/demo')
  eq(r.status, 201, 'second demo created')
  check(r.data.demo.wallSlug !== demoWall, 'demo slugs are unique per session')

  // ---- demo delete + account delete ----
  r = await call('DELETE', '/api/workspace', { cookie: demoCookie })
  eq(r.status, 200, 'demo workspace deleted')
  r = await call('GET', `/api/public/walls/${demoWall}`)
  eq(r.status, 404, 'deleted demo wall 404')

  r = await call('DELETE', '/api/workspace', { cookie })
  eq(r.status, 200, 'account deleted')
  r = await call('GET', '/api/auth/me', { cookie })
  eq(r.data.user, null, 'session cleared after delete')
  r = await call('GET', '/api/public/walls/maya-love-2')
  eq(r.status, 404, 'deleted account wall 404')

  console.log(`integration: ${passed} checks passed`)
} catch (error) {
  console.error(error)
  process.exitCode = 1
} finally {
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
  else child.kill()
}
