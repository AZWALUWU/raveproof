// Production smoke test for the deployed Worker.
// Usage: node scripts/prod-smoke.mjs [baseUrl]
// Some ISPs DNS-block *.workers.dev; set SMOKE_DNS_IP=172.67.177.217 to resolve workers.dev hosts directly.
import dns from 'node:dns'

const overrideIp = process.env.SMOKE_DNS_IP
if (overrideIp) {
  const realLookup = dns.lookup
  dns.lookup = (host, opts, cb) => {
    if (typeof host === 'string' && host.endsWith('.workers.dev')) {
      const done = typeof opts === 'function' ? opts : cb
      if (typeof opts === 'function') return process.nextTick(() => done(null, overrideIp, 4))
      if (opts?.all) return process.nextTick(() => done(null, [{ address: overrideIp, family: 4 }]))
      return process.nextTick(() => done(null, overrideIp, 4))
    }
    return realLookup.call(dns, host, opts, cb)
  }
}

const base = (process.argv[2] || 'https://raveproof.app-test2.workers.dev').replace(/\/$/, '')
const out = []
const check = (name, ok, extra = '') => out.push(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' ' + extra : ''}`)
const origin = { origin: base, 'content-type': 'application/json' }
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

// Undici occasionally gets ECONNRESET through the DNS override; one retry is enough.
const nativeFetch = globalThis.fetch.bind(globalThis)
globalThis.fetch = async (input, init) => {
  try {
    return await nativeFetch(input, init)
  } catch {
    await sleep(800)
    return nativeFetch(input, init)
  }
}

const cookieFrom = res => {
  const raw = res.headers.getSetCookie?.() ?? []
  const session = raw.find(line => line.startsWith('raveproof_session='))
  return session ? { pair: session.split(';')[0], attrs: session } : null
}

let session = null
const authed = (headers = {}) => ({ ...origin, ...headers, ...(session ? { cookie: session.pair } : {}) })
const jsonReq = (path, method, body, headers = {}) => fetch(base + path, { method, headers: authed(headers), body: body === undefined ? undefined : JSON.stringify(body) })

// ---------- static + public showcase ----------
const home = await fetch(base + '/')
const homeText = await home.text()
check('home 200', home.ok && homeText.includes('<title>Raveproof'))
check('home no mojibake', !homeText.includes('\uFFFD'))
const assetMatch = homeText.match(/\/assets\/index-[A-Za-z0-9_-]+\.js/)
check('home references built asset', Boolean(assetMatch))
if (assetMatch) {
  const asset = await fetch(base + assetMatch[0])
  const assetText = await asset.text()
  check('built JS asset 200', asset.ok && assetText.length > 100000, `bytes=${assetText.length}`)
  check('built JS no mojibake', !assetText.includes('\uFFFD'))
}
const embed = await fetch(base + '/embed.js')
const embedText = await embed.text()
check('embed.js served', embed.ok && embedText.includes('data-raveproof-ready') && embedText.length > 3000, `bytes=${embedText.length}`)
const favicon = await fetch(base + '/favicon.svg')
check('favicon served', favicon.ok && (await favicon.text()).includes('<svg'))

const health = await fetch(base + '/api/health')
check('health', health.ok && (await health.json()).ok === true)

const wallRes = await fetch(base + '/api/public/walls/fern-and-field')
const wall = await wallRes.json()
check('showcase wall public', wallRes.ok && wall.wall?.theme === 'light' && wall.testimonials?.length === 11, `status=${wallRes.status} cards=${wall.testimonials?.length}`)
check('showcase wall approved only + featured first', wall.testimonials.every(t => t.status === undefined) && wall.testimonials[0].featured && wall.testimonials[1].featured && wall.testimonials[2].featured === false)
check('showcase wall CTA', wall.wall?.ctaLabel === 'Book a pottery class')

const embedRes = await fetch(base + '/api/public/walls/fern-and-field/embed')
const embedData = await embedRes.json()
check('embed payload + CORS', embedRes.ok && embedRes.headers.get('access-control-allow-origin') === '*' && embedData.wall?.slug === 'fern-and-field' && embedData.testimonials?.length === 11)

const storiesRes = await fetch(base + '/api/public/walls/fern-and-field-stories')
const stories = await storiesRes.json()
check('editorial wall', storiesRes.ok && stories.wall?.theme === 'editorial' && stories.testimonials?.length === 11)

const formRes = await fetch(base + '/api/public/forms/fern-and-field-story')
const form = await formRes.json()
check('showcase form public', formRes.ok && form.form?.slug === 'fern-and-field-story' && form.allowVideo === true && form.brand?.name === 'Fern & Field', `status=${formRes.status}`)

const wallPage = await fetch(base + '/w/fern-and-field')
const wallHtml = await wallPage.text()
check('/w/fern-and-field HTML', wallPage.ok && wallHtml.includes('<title>') && /Fern &amp; Field|Fern & Field/.test(wallHtml), `status=${wallPage.status}`)
check('/w/fern-and-field OG rewrite', /Kind words from our studio table/i.test(wallHtml) && /og:title/i.test(wallHtml) && /og:description/i.test(wallHtml))
check('/w/fern-and-field no mojibake', !wallHtml.includes('\uFFFD'))
const missingWall = await fetch(base + '/w/no-such-wall-xyz')
check('unknown /w/ falls back to SPA', missingWall.ok && (await missingWall.text()).includes('Raveproof'))
const missingApi = await fetch(base + '/api/nope')
check('unknown API 404 JSON', missingApi.status === 404)
const unknownSlug = await fetch(base + '/api/public/walls/no-such-wall-xyz')
check('unknown public wall 404', unknownSlug.status === 404)

// Origin guard
const badOrigin = await fetch(base + '/api/auth/register', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://evil.example' }, body: '{}' })
check('cross-origin mutating request blocked', badOrigin.status === 403, `status=${badOrigin.status}`)

// ---------- demo workspace flow ----------
const demoRes = await fetch(base + '/api/auth/demo', { method: 'POST', headers: origin, body: '{}' })
const demo = await demoRes.json()
session = cookieFrom(demoRes)
check('demo created', demoRes.status === 201 && Boolean(demo.demo?.wallSlug) && Boolean(demo.demo?.formSlug) && Boolean(demo.user?.email?.startsWith('demo-')))
check('session cookie hardened', Boolean(session) && /HttpOnly/i.test(session?.attrs ?? '') && /Secure/i.test(session?.attrs ?? '') && /SameSite=Lax/i.test(session?.attrs ?? ''), session?.attrs?.replace(/raveproof_session=[^;]+/, 'raveproof_session=…'))

if (session) {
  const appRes = await jsonReq('/api/app', 'GET')
  const app = await appRes.json()
  check('demo app data', appRes.ok && app.workspace?.isDemo === true && app.plan?.key === 'pro' && app.plan?.beta === true && app.walls?.length === 2 && app.forms?.length === 2 && app.testimonials?.length === 16, `walls=${app.walls?.length} forms=${app.forms?.length} notes=${app.testimonials?.length} plan=${app.plan?.key}`)
  check('demo analytics seeded', app.analytics?.totals?.wall_view > 0 && app.analytics?.totals?.widget_load > 0 && app.analytics?.series?.length === 14)

  // locked theme for Pro
  const locked = await jsonReq('/api/walls', 'POST', { title: 'Sunset attempt', slug: 'smoke-sunset-attempt', headline: 'Sunset attempt', subheadline: '', theme: 'sunset', accent: '#FF3D6E', showStars: true, ctaLabel: '', ctaUrl: '', footer: '', hideBranding: false })
  check('sunset locked on Pro', locked.status === 403, `status=${locked.status}`)
  const badCta = await jsonReq('/api/walls', 'POST', { title: 'CTA attempt', slug: 'smoke-cta-attempt', headline: 'CTA attempt', subheadline: '', theme: 'light', accent: '#FF3D6E', showStars: true, ctaLabel: 'Only label', ctaUrl: '', footer: '', hideBranding: false })
  check('CTA needs both label and URL', badCta.status === 400 || badCta.status === 403, `status=${badCta.status}`)

  // create wall (Midnight) + slug conflict + update + delete
  const wallBody = { title: 'Smoke Wall', slug: 'smoke-wall-prod', headline: 'Smoke tested promises', subheadline: 'A wall created by the production smoke test.', theme: 'midnight', accent: '#8B5CF6', showStars: true, ctaLabel: '', ctaUrl: '', footer: 'Smoke footer', hideBranding: false }
  const created = await jsonReq('/api/walls', 'POST', wallBody)
  const createdWall = (await created.json()).wall
  check('create midnight wall', created.status === 201 && createdWall?.theme === 'midnight' && createdWall?.slug === 'smoke-wall-prod', `status=${created.status}`)
  const conflict = await jsonReq('/api/walls', 'POST', wallBody)
  check('wall slug conflict 409', conflict.status === 409, `status=${conflict.status}`)
  const pubNew = await fetch(base + '/api/public/walls/smoke-wall-prod')
  const pubNewData = await pubNew.json()
  check('new wall public with 12 approved', pubNew.ok && pubNewData.wall?.theme === 'midnight' && pubNewData.testimonials?.length === 12, `cards=${pubNewData.testimonials?.length}`)
  if (createdWall?.id) {
    const put = await jsonReq(`/api/walls/${createdWall.id}`, 'PUT', { ...wallBody, headline: 'Smoke tested promises, edited', theme: 'editorial' })
    const putWall = (await put.json()).wall
    check('update wall', put.ok && putWall?.headline === 'Smoke tested promises, edited' && putWall?.theme === 'editorial', `status=${put.status}`)
  }

  // form + public submit + moderation
  const formCreated = await jsonReq('/api/forms', 'POST', { title: 'Smoke Form', slug: 'smoke-form-prod', prompt: 'What did the smoke test ever do for you?', intro: '', thankYou: 'Thanks, smoke tester.' })
  const formRow = (await formCreated.json()).form
  check('create form', formCreated.status === 201 && formRow?.slug === 'smoke-form-prod', `status=${formCreated.status}`)
  const pubForm = await fetch(base + '/api/public/forms/smoke-form-prod')
  const pubFormData = await pubForm.json()
  check('new public form', pubForm.ok && pubFormData.form?.prompt === 'What did the smoke test ever do for you?' && pubFormData.allowVideo === true)

  const submit = await fetch(base + '/api/public/forms/smoke-form-prod/submit', { method: 'POST', headers: origin, body: JSON.stringify({ authorName: 'Smoke Tester', authorRole: 'QA bot', authorCompany: 'Raveproof', quote: 'The smoke test approved one note and the wall updated exactly as promised.', rating: 5, videoUrl: '', website: '' }) })
  const submitBody = await submit.json()
  check('public submit accepted', submit.status === 201 && submitBody.ok === true && submitBody.thankYou === 'Thanks, smoke tester.', `status=${submit.status}`)

  const appAfterSubmit = await (await jsonReq('/api/app', 'GET')).json()
  const pending = appAfterSubmit.testimonials.find(t => t.authorName === 'Smoke Tester')
  check('submission lands pending', pending?.status === 'pending' && appAfterSubmit.testimonials.length === 17, `notes=${appAfterSubmit.testimonials.length} status=${pending?.status}`)
  const hidden = await (await fetch(base + '/api/public/walls/halcyon-' + demo.demo.wallSlug.split('-')[1] + '-love')).json().catch(() => ({}))
  check('pending note not public', hidden.testimonials?.length === 12 && !hidden.testimonials?.some(t => t.authorName === 'Smoke Tester'), `cards=${hidden.testimonials?.length}`)
  if (pending?.id) {
    const approve = await jsonReq(`/api/testimonials/${pending.id}`, 'PATCH', { status: 'approved' })
    check('approve testimonial', approve.ok && (await approve.json()).testimonial?.status === 'approved', `status=${approve.status}`)
    const live = await (await fetch(base + '/api/public/walls/' + demo.demo.wallSlug)).json()
    check('approved note now public', live.testimonials?.length === 13 && live.testimonials.some(t => t.authorName === 'Smoke Tester'), `cards=${live.testimonials?.length}`)
    const unfeatured = live.testimonials.find(t => t.featured)
    if (unfeatured) {
      const feat = await jsonReq(`/api/testimonials/${unfeatured.id}`, 'PATCH', { featured: true })
      check('feature toggle', feat.ok && (await feat.json()).testimonial?.featured === true)
    }
  }
  // honeypot submission gets a generic thank-you and is not stored
  const honeypot = await fetch(base + '/api/public/forms/smoke-form-prod/submit', { method: 'POST', headers: origin, body: JSON.stringify({ authorName: 'Bot', quote: 'Buy cheap links now and forever', rating: 5, website: 'http://spam.example' }) })
  check('honeypot answered generically', honeypot.status === 201, `status=${honeypot.status}`)
  const afterBot = await (await jsonReq('/api/app', 'GET')).json()
  check('honeypot not stored', afterBot.testimonials.length === 17, `notes=${afterBot.testimonials.length}`)

  // export
  const csvRes = await fetch(base + '/api/workspace/export?format=csv', { headers: authed() })
  const csv = await csvRes.text()
  check('CSV export', csvRes.ok && csv.startsWith('id,authorName,authorRole') && csv.includes('Smoke Tester') && csv.includes(',pending,no,') && csv.split('\r\n').length === 18, `bytes=${csv.length} lines=${csv.split('\r\n').length}`)
  const jsonRes = await fetch(base + '/api/workspace/export?format=json', { headers: authed() })
  const exported = await jsonRes.json()
  check('JSON export', jsonRes.ok && exported.brand === 'Halcyon Studio' && Array.isArray(exported.testimonials) && exported.testimonials.length === 17 && typeof exported.exportedAt === 'string')

  // leads
  const lead = await jsonReq('/api/leads', 'POST', { email: 'smoke-lead@example.com', plan: 'agency', note: 'Production smoke lead.' })
  const leadBody = await lead.json()
  check('lead captured', lead.ok && leadBody.ok === true, `status=${lead.status}`)

  // public counters: fetching the wall tracks a view, the click beacon tracks CTA clicks
  const view = await fetch(base + '/api/public/walls/smoke-wall-prod', { headers: authed() })
  const click = await fetch(base + '/api/public/walls/smoke-wall-prod/click', { method: 'POST', headers: { origin: base, 'content-type': 'application/json' }, body: '{}' })
  check('public counters accept view and click', view.ok && click.ok, `view=${view.status} click=${click.status}`)

  // delete wall + form
  if (createdWall?.id) {
    const delWall = await jsonReq(`/api/walls/${createdWall.id}`, 'DELETE')
    check('delete wall', delWall.ok, `status=${delWall.status}`)
    const gone = await fetch(base + '/api/public/walls/smoke-wall-prod')
    check('deleted wall 404', gone.status === 404)
  }
  if (formRow?.id) {
    const delForm = await jsonReq(`/api/forms/${formRow.id}`, 'DELETE')
    check('delete form', delForm.ok, `status=${delForm.status}`)
    const goneForm = await fetch(base + '/api/public/forms/smoke-form-prod')
    check('deleted form 404', goneForm.status === 404)
  }

  // delete demo workspace
  const delDemo = await jsonReq('/api/workspace', 'DELETE')
  check('delete demo workspace', delDemo.ok, `status=${delDemo.status}`)
  const afterDel = await jsonReq('/api/app', 'GET')
  check('demo workspace gone', afterDel.status === 401 || afterDel.status === 404, `status=${afterDel.status}`)
  session = null
}

// ---------- real account lifecycle ----------
const email = `smoke-${Date.now()}@example.com`
const password = 'smoke-test-password-123'
const reg = await fetch(base + '/api/auth/register', { method: 'POST', headers: origin, body: JSON.stringify({ email, password }) })
session = cookieFrom(reg)
check('register account', reg.status === 201 && Boolean(session), `status=${reg.status}`)
if (session) {
  const app = await (await jsonReq('/api/app', 'GET')).json()
  check('fresh workspace defaults', app.workspace?.isDemo === false && app.plan?.key === 'pro' && app.plan?.billingPlan === 'free' && app.walls?.length === 0 && app.testimonials?.length === 0 && app.workspace?.brandName?.startsWith('Smoke'), `brand=${app.workspace?.brandName}`)
  const upd = await jsonReq('/api/workspace', 'PUT', { name: 'Smoke Workspace', brandName: 'Smoke Studio', website: 'https://smoke.example', logoUrl: '', accent: '#3DDC97' })
  const updBody = await upd.json()
  check('update workspace', upd.ok && updBody.workspace?.brandName === 'Smoke Studio' && updBody.workspace?.accent === '#3DDC97', `status=${upd.status}`)
  const manual = await jsonReq('/api/testimonials', 'POST', { authorName: 'Maya Kusuma', authorRole: 'Founder', authorCompany: 'Kopi Kita', avatarUrl: '', quote: 'A real workspace can add its first testimonial by hand.', rating: 5, videoUrl: '', tags: 'Launch, launch, QA', status: 'approved', featured: true })
  const manualBody = await manual.json()
  check('manual testimonial normalized tags', manual.status === 201 && manualBody.testimonial?.tags === 'launch,qa', `status=${manual.status} tags=${manualBody.testimonial?.tags}`)
  const badVideo = await jsonReq('/api/testimonials', 'POST', { authorName: 'Maya', quote: 'A video link that is not YouTube or Vimeo should fail.', rating: 5, videoUrl: 'https://evil.example/video', tags: '', status: 'pending', featured: false })
  check('non-YouTube/Vimeo video rejected', badVideo.status === 400, `status=${badVideo.status}`)
  const pw = await jsonReq('/api/workspace/password', 'POST', { currentPassword: password, newPassword: 'smoke-test-password-456' })
  check('change password', pw.ok, `status=${pw.status}`)
  const logout = await jsonReq('/api/auth/logout', 'POST')
  check('logout', logout.ok)
  session = null
  const oldLogin = await fetch(base + '/api/auth/login', { method: 'POST', headers: origin, body: JSON.stringify({ email, password }) })
  check('old password rejected', oldLogin.status === 401, `status=${oldLogin.status}`)
  const relogin = await fetch(base + '/api/auth/login', { method: 'POST', headers: origin, body: JSON.stringify({ email, password: 'smoke-test-password-456' }) })
  session = cookieFrom(relogin)
  check('login with new password', relogin.ok && Boolean(session), `status=${relogin.status}`)
  if (session) {
    const del = await jsonReq('/api/workspace', 'DELETE')
    check('delete account workspace', del.ok, `status=${del.status}`)
    const loginGone = await fetch(base + '/api/auth/login', { method: 'POST', headers: origin, body: JSON.stringify({ email, password: 'smoke-test-password-456' }) })
    check('deleted account cannot log in', loginGone.status === 401, `status=${loginGone.status}`)
  }
}

// Rate-limit check (login bucket). 28 attempts guarantees hitting 429 even if the fixed window rolls over mid-loop.
let saw429 = false
for (let i = 0; i < 28; i++) {
  const res = await fetch(base + '/api/auth/login', { method: 'POST', headers: origin, body: JSON.stringify({ email: 'nobody@example.com', password: 'wrong-password-123' }) })
  if (res.status === 429) { saw429 = true; break }
  await sleep(50)
}
check('login rate limit triggers 429', saw429)

console.log(out.join('\n'))
console.log(`SUMMARY pass=${out.filter(l => l.startsWith('PASS')).length} fail=${out.filter(l => l.startsWith('FAIL')).length}`)
process.exitCode = out.some(l => l.startsWith('FAIL')) ? 1 : 0
