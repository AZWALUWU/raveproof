// Renders marketing/data/cards.json into marketing/assets/social/<id>.png using headless Chromium.
// Usage: node marketing/studio/render-cards.mjs [--only id1,id2] [--out dir] [--data path]
// Chromium resolution: CHROME_PATH env, or a local ms-playwright install, or playwright's bundled browser.
// Playwright module resolution: PLAYWRIGHT_PATH env (path to playwright-core package), or local `playwright`/`playwright-core` if installed.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join, resolve, relative, isAbsolute } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { homedir } from 'node:os'

const studio = dirname(fileURLToPath(import.meta.url))
const root = resolve(studio, '..', '..') // raveproof repo root
const args = process.argv.slice(2)
const arg = (name, fallback) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : fallback }

const dataPath = resolve(root, arg('--data', 'marketing/data/cards.json'))
const outDir = resolve(root, arg('--out', 'marketing/assets/social'))
const only = arg('--only', '') ? new Set(arg('--only', '').split(',').map(s => s.trim()).filter(Boolean)) : null

const SIZES = {
  landscape: { width: 1200, height: 675 },
  portrait: { width: 1080, height: 1350 },
  square: { width: 1080, height: 1080 },
  og: { width: 1200, height: 630 },
  ph: { width: 1270, height: 760 },
}

async function loadPlaywright() {
  const candidates = [process.env.PLAYWRIGHT_PATH, 'playwright-core', 'playwright'].filter(Boolean)
  for (const c of candidates) {
    try {
      const mod = await import(c.startsWith('file:') || isAbsolute(c) ? pathToFileURL(c).href : c)
      return mod.chromium ? mod : mod.default
    } catch (e) { /* try next */ }
  }
  throw new Error('Playwright not found. Run `npm i -D playwright-core` in the repo or set PLAYWRIGHT_PATH to a playwright-core/playwright package path.')
}

function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH
  const roots = [
    join(process.env.LOCALAPPDATA || '', 'ms-playwright'),
    join(homedir(), '.cache', 'ms-playwright'),
    join(homedir(), 'Library', 'Caches', 'ms-playwright'),
  ].filter(existsSync)
  for (const base of roots) {
    for (const dir of readdirSync(base).filter(d => d.startsWith('chromium')).sort().reverse()) {
      for (const rel of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe', 'chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing']) {
        const p = join(base, dir, rel)
        if (existsSync(p)) return p
      }
    }
  }
  return undefined // let playwright find its own bundled chromium
}

const cards = JSON.parse(readFileSync(dataPath, 'utf8'))
const selected = cards.filter(c => !only || only.has(c.id))
if (!selected.length) { console.error('No cards matched.'); process.exit(1) }
for (const c of selected) {
  if (!SIZES[c.format]) throw new Error(`Card ${c.id}: unknown format "${c.format}"`)
  if (c.kind === 'demo') {
    const img = resolve(studio, c.image)
    if (!existsSync(img)) throw new Error(`Card ${c.id}: image not found: ${c.image}`)
  }
}
mkdirSync(outDir, { recursive: true })

const { chromium } = await loadPlaywright()
const executablePath = findChrome()
const browser = await chromium.launch({ ...(executablePath ? { executablePath } : {}), args: ['--allow-file-access-from-files', '--font-render-hinting=none'] })
const pageUrl = pathToFileURL(join(studio, 'card.html')).href
let rendered = 0; const failures = []

// Carousel slides without their own caption/alt inherit from the first slide of the same carousel.
const carouselText = (carouselId, key) => (cards.find(c => c.carousel && c.carousel.id === carouselId && c[key]) || {})[key] || ''

for (const card of selected) {
  const size = SIZES[card.format]
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1 })
  try {
    await page.goto(pageUrl, { waitUntil: 'load' })
    await page.evaluate(c => window.renderCard(c), card)
    // overflow guard: text nodes that spill past the card or overlap the footer
    const overflow = await page.evaluate(() => {
      const cardEl = document.querySelector('.card'); const cr = cardEl.getBoundingClientRect()
      const bad = []
      for (const el of cardEl.querySelectorAll('h1, .sub, .statement-text, .items, .t, .d, .caption, .badge, .brandline, .eyebrow')) {
        const r = el.getBoundingClientRect()
        if (r.right > cr.right + 1 || r.bottom > cr.bottom + 1 || r.left < cr.left - 1 || r.top < cr.top - 1) bad.push(el.className || el.tagName)
        if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') bad.push(`clipped:${el.className || el.tagName}`)
      }
      const foot = cardEl.querySelector('footer.foot').getBoundingClientRect()
      const main = cardEl.querySelector('main.body').getBoundingClientRect()
      if (main.bottom > foot.top + 2) bad.push(`main overlaps footer by ${Math.round(main.bottom - foot.top)}px`)
      return [...new Set(bad)]
    })
    const out = join(outDir, `${card.id}.png`)
    await page.screenshot({ path: out, type: 'png' })
    rendered++
    console.log(`${overflow.length ? 'WARN' : 'ok  '} ${card.id}.png (${size.width}x${size.height})${overflow.length ? ' — ' + overflow.join(', ') : ''}`)
  } catch (e) {
    failures.push({ id: card.id, error: e.message })
    console.error(`FAIL ${card.id}: ${e.message}`)
  } finally {
    await page.close()
  }
}
await browser.close()

// Captions/alt manifest for posting (do not publish before brand-editor + proof-steward gates).
if (!only) {
  const lines = ['# Rendered social cards — captions & alt text', '', 'Generated from `marketing/data/cards.json` by `marketing/studio/render-cards.mjs`. Status: proofed copy (visual QA required after re-render). Carousel slides share one post.', '', '| File | Format | Kind | Caption | Alt text |', '| --- | --- | --- | --- | --- |']
  for (const c of cards) {
    const size = SIZES[c.format]
    const cap = (c.caption || (c.carousel ? carouselText(c.carousel.id, 'caption') : '') || '').replace(/\|/g, '\\|').replace(/\n/g, ' ')
    const alt = (c.alt || (c.carousel ? carouselText(c.carousel.id, 'alt') : '') || '').replace(/\|/g, '\\|').replace(/\n/g, ' ')
    lines.push(`| \`assets/social/${c.id}.png\` | ${c.format} ${size.width}×${size.height} | ${c.kind}${c.carousel ? ` ${c.carousel.n}/${c.carousel.total}` : ''} | ${cap || '—'} | ${alt || '—'} |`)
  }
  writeFileSync(join(outDir, 'captions.md'), lines.join('\n') + '\n')
  console.log(`captions.md written (${cards.length} cards)`)
}
if (failures.length) { console.error(`${failures.length} failed, ${rendered} rendered`); process.exit(1) }
console.log(`Rendered ${rendered} card(s) to ${relative(root, outDir)}`)
