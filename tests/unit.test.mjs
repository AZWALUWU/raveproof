import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import {
  BETA_MODE, PLAN_KEYS, PLANS, effectivePlan, canUseTheme, canUseVideo, canHideBranding,
  canAddWall, canAddForm, canAddTestimonial, slugify, makeSlug, isValidSlug, parseTags,
  normalizeTags, csvEscape, toCsv, summarizeAnalytics, lastNDays, monthLabel, fillTemplate,
  normalizeVideoUrl, normalizeHttpUrl, ratingLabel, initialsOf, avatarHue, limitMessage,
  firstError, DEFAULT_ACCENT, WALL_THEMES,
} from '../shared/board.ts'

describe('plans and limits', () => {
  it('defines free, pro and agency tiers with sensible order', () => {
    assert.deepEqual([...PLAN_KEYS], ['free', 'pro', 'agency'])
    assert.equal(PLANS.free.price, 0)
    assert.ok(PLANS.pro.price > 0 && PLANS.agency.price > PLANS.pro.price)
    assert.ok(PLANS.agency.walls > PLANS.pro.walls && PLANS.pro.walls > PLANS.free.walls)
    assert.ok(PLANS.agency.testimonials > PLANS.pro.testimonials && PLANS.pro.testimonials > PLANS.free.testimonials)
    assert.equal(PLANS.free.hideBranding, false)
    assert.equal(PLANS.pro.hideBranding, true)
    assert.equal(PLANS.free.video, false)
  })

  it('public beta unlocks pro features for free workspaces', () => {
    assert.equal(BETA_MODE, true)
    assert.equal(effectivePlan('free'), 'pro')
    assert.equal(effectivePlan('pro'), 'pro')
    assert.equal(effectivePlan('agency'), 'agency')
    assert.equal(effectivePlan('bogus'), 'pro')
  })

  it('maps themes to tiers', () => {
    assert.equal(canUseTheme('free', 'light'), true)
    assert.equal(canUseTheme('free', 'midnight'), false)
    assert.equal(canUseTheme('free', 'editorial'), false)
    assert.equal(canUseTheme('free', 'sunset'), false)
    assert.equal(canUseTheme('pro', 'midnight'), true)
    assert.equal(canUseTheme('pro', 'editorial'), true)
    assert.equal(canUseTheme('pro', 'sunset'), false)
    assert.equal(canUseTheme('agency', 'sunset'), true)
    assert.equal(canUseTheme('nonsense', 'light'), true)
    assert.equal(WALL_THEMES.length, 4)
  })

  it('gates video and branding removal', () => {
    assert.equal(canUseVideo('free'), false)
    assert.equal(canUseVideo('pro'), true)
    assert.equal(canHideBranding('free'), false)
    assert.equal(canHideBranding('agency'), true)
  })

  it('checks collection counts against plan limits', () => {
    assert.equal(canAddWall('free', 0), true)
    assert.equal(canAddWall('free', 1), false)
    assert.equal(canAddWall('pro', 4), true)
    assert.equal(canAddWall('pro', 5), false)
    assert.equal(canAddForm('free', 1), false)
    assert.equal(canAddForm('pro', 4), true)
    assert.equal(canAddForm('pro', 5), false)
    assert.equal(canAddTestimonial('free', 24), true)
    assert.equal(canAddTestimonial('free', 25), false)
    assert.equal(canAddTestimonial('agency', 1999), true)
    assert.equal(canAddTestimonial('agency', 2000), false)
  })

  it('produces helpful limit messages', () => {
    assert.match(limitMessage('walls', 'free'), /1 wall/)
    assert.match(limitMessage('testimonials', 'pro'), /250 testimonials/)
    assert.match(limitMessage('forms', 'pro'), /5 forms/)
    assert.match(limitMessage('theme', 'free'), /Midnight/)
    assert.match(limitMessage('video', 'free'), /Video/)
    assert.match(limitMessage('branding', 'free'), /branding/)
    assert.ok(limitMessage('unknown', 'free').length > 0)
  })
})

describe('slugs and validation', () => {
  it('slugifies names into URL-safe strings', () => {
    assert.equal(slugify('Fern & Field Ceramic Studio'), 'fern-field-ceramic-studio')
    assert.equal(slugify('  Café déjà vu!  '), 'cafe-deja-vu')
    assert.equal(slugify('---'), '')
    assert.equal(slugify('a'.repeat(80)).length, 40)
  })

  it('validates and builds unique-style slugs', () => {
    assert.equal(isValidSlug('halcyon-love'), true)
    assert.equal(isValidSlug('ab'), false)
    assert.equal(isValidSlug('-bad'), false)
    assert.equal(isValidSlug('Bad-Case'), false)
    assert.equal(isValidSlug('ok-slug-'), false)
    assert.equal(isValidSlug('a'.repeat(41)), false)
    const slug = makeSlug('Client Love Wall', 'AbC123')
    assert.equal(slug, 'client-love-wall-abc123')
    assert.equal(isValidSlug(slug), true)
    assert.equal(isValidSlug(makeSlug('', 'xyz789')), true)
    assert.equal(makeSlug('A very long headline that goes on and on and on and on', 'q1w2').length <= 40, true)
  })

  it('normalizes tags', () => {
    assert.deepEqual(parseTags('Design, coaching , design,  , Video'), ['Design', 'coaching', 'Video'])
    assert.deepEqual(parseTags('a,b,c,d,e,f,g,h'), ['a', 'b', 'c', 'd', 'e', 'f'])
    assert.equal(parseTags('x'.repeat(40))[0].length, 24)
    assert.equal(normalizeTags('  b , a, b ,c, a '), 'a,b,c')
    assert.equal(normalizeTags('x'.repeat(30) + ',' + 'y'.repeat(30) + ',' + 'Z'.repeat(30)), `${'x'.repeat(24)},${'y'.repeat(24)},${'z'.repeat(24)}`)
  })

  it('parses first zod-style error messages', () => {
    const issues = [{ message: 'Too short' }, { message: 'Bad slug' }]
    assert.equal(firstError({ issues }), 'Too short')
    assert.equal(firstError({ issues: [] }), 'Check the form and try again.')
    assert.equal(firstError(null), 'Check the form and try again.')
  })
})

describe('urls', () => {
  it('normalizes http(s) urls', () => {
    assert.equal(normalizeHttpUrl('example.com/path'), 'https://example.com/path')
    assert.equal(normalizeHttpUrl('https://Example.com/Path?q=1'), 'https://example.com/Path?q=1')
    assert.equal(normalizeHttpUrl('http://localhost:8787'), 'http://localhost:8787')
    assert.equal(normalizeHttpUrl(''), '')
    assert.equal(normalizeHttpUrl('javascript:alert(1)'), null)
    assert.equal(normalizeHttpUrl('data:text/html,hi'), null)
    assert.equal(normalizeHttpUrl('ftp://example.com'), null)
    assert.equal(normalizeHttpUrl('not a url'), null)
    assert.equal(normalizeHttpUrl('https://' + 'a'.repeat(400) + '.com'), null)
  })

  it('accepts only video links on known hosts', () => {
    assert.equal(normalizeVideoUrl('https://www.youtube.com/watch?v=abc123'), 'https://www.youtube.com/watch?v=abc123')
    assert.equal(normalizeVideoUrl('https://youtu.be/abc123'), 'https://youtu.be/abc123')
    assert.equal(normalizeVideoUrl('https://vimeo.com/123456'), 'https://vimeo.com/123456')
    assert.equal(normalizeVideoUrl('https://youtube.com/shorts/abc'), 'https://youtube.com/shorts/abc')
    assert.equal(normalizeVideoUrl('https://example.com/video.mp4'), null)
    assert.equal(normalizeVideoUrl('https://evil-youtube.com/watch?v=1'), null)
    assert.equal(normalizeVideoUrl(''), '')
    assert.equal(normalizeVideoUrl('javascript:alert(1)'), null)
  })
})

describe('display helpers', () => {
  it('derives initials and stable hue from a name', () => {
    assert.equal(initialsOf('Maya Kusuma'), 'MK')
    assert.equal(initialsOf('  dimas  '), 'D')
    assert.equal(initialsOf('A'), 'A')
    assert.equal(initialsOf(''), '?')
    assert.equal(initialsOf('de la Cruz, Ana Maria'), 'AM')
    assert.equal(avatarHue('Maya Kusuma'), avatarHue('Maya Kusuma'))
    assert.ok(avatarHue('Maya Kusuma') >= 0 && avatarHue('Maya Kusuma') < 360)
  })

  it('labels ratings and formats a month', () => {
    assert.equal(ratingLabel(5), '5 out of 5 stars')
    assert.equal(ratingLabel(1), '1 out of 5 stars')
    assert.equal(monthLabel('2026-12-23'), 'Dec 2026')
  })
})

describe('templates', () => {
  it('fills {{name}} placeholders and ignores unknown ones', () => {
    assert.equal(fillTemplate('Hi {{name}}, thanks for being a {{missing}}!', { name: 'Maya' }), 'Hi Maya, thanks for being a {{missing}}!')
    assert.equal(fillTemplate('Plain text', { name: 'Maya' }), 'Plain text')
  })
})

describe('csv export', () => {
  it('escapes and quotes fields', () => {
    assert.equal(csvEscape('hello'), 'hello')
    assert.equal(csvEscape('a,b'), '"a,b"')
    assert.equal(csvEscape('say "hi"'), '"say ""hi"""')
    assert.equal(csvEscape(null), '')
    assert.equal(csvEscape('line\nbreak'), '"line\nbreak"')
  })

  it('serializes testimonials with a header and all rows', () => {
    const csv = toCsv([
      { id: 't1', authorName: 'Maya', authorRole: 'Founder', authorCompany: 'Bloom', quote: 'Loved it, truly', rating: 5, status: 'approved', featured: 1, tags: 'design', source: 'form', createdAt: 0 },
    ])
    const lines = csv.split('\r\n')
    assert.equal(lines.length, 2)
    assert.equal(lines[0].split(',')[0], 'id')
    assert.match(lines[1], /"Loved it, truly"/)
    assert.match(lines[1], /^t1,Maya,Founder,Bloom,/)
  })
})

describe('analytics', () => {
  it('lists consecutive UTC days ending today', () => {
    const days = lastNDays(Date.UTC(2026, 11, 23, 10), 3)
    assert.deepEqual(days, ['2026-12-21', '2026-12-22', '2026-12-23'])
  })

  it('summarizes totals, series and conversion', () => {
    const rows = [
      { day: '2026-12-22', type: 'wall_view', count: 10 },
      { day: '2026-12-22', type: 'form_view', count: 4 },
      { day: '2026-12-23', type: 'wall_view', count: 6 },
      { day: '2026-12-23', type: 'widget_load', count: 8 },
      { day: '2026-12-23', type: 'cta_click', count: 2 },
      { day: '2026-12-23', type: 'form_view', count: 6 },
      { day: '2026-12-23', type: 'form_submit', count: 3 },
    ]
    const summary = summarizeAnalytics(rows, Date.UTC(2026, 11, 23, 10), 3)
    assert.equal(summary.totals.wall_view, 16)
    assert.equal(summary.totals.widget_load, 8)
    assert.equal(summary.totals.cta_click, 2)
    assert.equal(summary.totals.form_view, 10)
    assert.equal(summary.totals.form_submit, 3)
    assert.equal(summary.conversion, 30)
    assert.equal(summary.series.length, 3)
    assert.deepEqual(summary.series[2], { day: '2026-12-23', wall_view: 6, widget_load: 8, cta_click: 2, form_view: 6, form_submit: 3 })
    assert.equal(summary.series[0].wall_view, 0)
    assert.equal(summarizeAnalytics([], 0, 5).conversion, 0)
  })
})

describe('constants', () => {
  it('exposes a default accent and theme list', () => {
    assert.match(DEFAULT_ACCENT, /^#[0-9A-Fa-f]{6}$/)
    assert.deepEqual(WALL_THEMES.map(t => t.key), ['light', 'midnight', 'editorial', 'sunset'])
    for (const theme of WALL_THEMES) assert.ok(theme.label.length > 0 && theme.blurb.length > 0)
  })
})

describe('embed widget', () => {
  it('renders a video button only when a testimonial has a real video URL', async () => {
    const code = readFileSync(new URL('../public/embed.js', import.meta.url), 'utf8')
    let html = ''
    const root = { set innerHTML(value) { html = value }, querySelector: () => null }
    const host = { getAttribute: name => (name === 'data-raveproof' ? 'demo-wall' : null), setAttribute() {}, attachShadow: () => root }
    const sandbox = {
      document: { readyState: 'complete', currentScript: { src: 'https://raveproof.example/embed.js' }, querySelectorAll: () => [host], addEventListener() {} },
      location: { href: 'https://host.example/page' },
      URL, encodeURIComponent, console, setTimeout,
      fetch: async () => ({
        ok: true,
        json: async () => ({
          wall: { theme: 'light', accent: '#C96F4A', headline: 'Kind words from our studio table' },
          branding: true,
          testimonials: [
            { authorName: 'Anindya', quote: 'No video field', rating: 5 },
            { authorName: 'Bagas', quote: 'Blank video field', rating: 5, videoUrl: '   ' },
            { authorName: 'Kirana', quote: 'Has a real video', rating: 5, videoUrl: 'https://www.youtube.com/watch?v=abc123' },
          ],
        }),
      }),
    }
    vm.runInNewContext(code, sandbox)
    await new Promise(resolve => setTimeout(resolve, 20))
    assert.match(html, /Kind words from our studio table/)
    assert.equal((html.match(/class="rp-video"/g) || []).length, 1)
    assert.match(html, /https:\/\/www\.youtube\.com\/watch\?v=abc123/)
  })
})
