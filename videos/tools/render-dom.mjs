// render-dom.mjs: render a DOM/CSS seek(t) page to MP4 with motion blur, using playwright-core screenshots.
//   node render-dom.mjs page.html out.mp4 [fps=30] [subframes=2] [workers=4]
//   node render-dom.mjs page.html sheet.png --stills 0.5,1.2,3
// Optional: window.buildAudio(ctx) schedules the soundtrack on any (Offline)AudioContext.
// Set CHROME_PATH to point at a Chromium binary; otherwise Playwright's bundled browser is used.
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { writeFileSync, mkdirSync, rmSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const [, , html, out, a3 = '30', a4 = '2', a5 = '4'] = process.argv
if (!html || !out) { console.log('usage: node render-dom.mjs page.html out.mp4 [fps] [subframes] [workers]'); process.exit(1) }
const run = args => new Promise((res, rej) => { const p = spawn('ffmpeg', args, { stdio: 'inherit' }); p.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()) })
const url = pathToFileURL(path.resolve(html)).href + '?render'
const executablePath = process.env.CHROME_PATH || undefined
const browser = await chromium.launch({ executablePath, args: ['--allow-file-access-from-files', '--force-color-profile=srgb', '--hide-scrollbars'] })

const probe = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
await probe.goto(url)
await probe.waitForFunction(() => window.VIDEO && typeof window.seek === 'function')
if (await probe.evaluate(() => typeof window.ready?.then === 'function')) await probe.evaluate(() => window.ready)
const V = await probe.evaluate(() => window.VIDEO)
await probe.close()

async function openPage() {
  const page = await browser.newPage({ viewport: { width: V.w, height: V.h }, deviceScaleFactor: 1 })
  await page.goto(url)
  await page.waitForFunction(() => window.VIDEO && typeof window.seek === 'function')
  if (await page.evaluate(() => typeof window.ready?.then === 'function')) await page.evaluate(() => window.ready)
  const bad = await page.evaluate(async () => {
    await Promise.all([...document.fonts].map(f => f.load().catch(() => {})))
    await document.fonts.ready
    return [...document.fonts].filter(f => f.status !== 'loaded').map(f => f.family)
  })
  if (bad.length) console.warn('WARNING: fonts did not load:', [...new Set(bad)].join(', '))
  return page
}
const shot = async (page, t) => { await page.evaluate(t => window.seek(t), t); return page.screenshot({ type: 'jpeg', quality: 95 }) }

if (a3 === '--stills') {
  const page = await openPage()
  const times = a4.split(',').map(Number), dir = out + '.frames'
  mkdirSync(dir, { recursive: true })
  for (let i = 0; i < times.length; i++) writeFileSync(`${dir}/${String(i).padStart(3, '0')}.jpg`, await shot(page, times[i]))
  await browser.close()
  const cols = Math.min(3, times.length), rows = Math.ceil(times.length / cols)
  await run(['-v', 'error', '-y', '-framerate', '1', '-i', `${dir}/%03d.jpg`, '-vf', `scale=640:-1,tile=${cols}x${rows}:padding=6:color=gray`, '-frames:v', '1', out])
  rmSync(dir, { recursive: true })
  console.log('stills ->', out); process.exit(0)
}

const fps = +a3, sub = Math.max(1, +a4), workers = Math.max(1, +a5), N = Math.round(V.duration * fps)
const base = out.replace(/\.mp4$/, ''), silent = base + '_silent.mp4'
const vf = sub > 1 ? ['-vf', `tmix=frames=${sub},select='eq(mod(n\\,${sub})\\,${sub - 1})',setpts=N/(${fps}*TB)`] : []
const t0 = Date.now(); let doneFrames = 0
const per = Math.ceil(N / workers), segs = []
await Promise.all(Array.from({ length: workers }, async (_, w) => {
  const a = w * per, b = Math.min(N, a + per); if (a >= b) return
  const seg = `${base}_seg${w}.mp4`; segs[w] = seg
  const page = await openPage()
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps * sub), '-i', '-', ...vf,
    '-r', String(fps), '-c:v', 'libx264', '-threads', '2', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'veryfast', seg], { stdio: ['pipe', 'inherit', 'inherit'] })
  ff.stdin.on('error', () => {})
  const closed = new Promise((res, rej) => ff.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()))
  for (let f = a; f < b; f++) {
    for (let s = 0; s < sub; s++) {
      const buf = await shot(page, (f + (sub > 1 ? (s / sub) * 0.5 : 0)) / fps)
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r))
    }
    if (++doneFrames % 60 === 0) process.stdout.write(`\r${doneFrames}/${N} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`)
  }
  ff.stdin.end(); await closed; await page.close()
}))
const list = base + '_segs.txt'
writeFileSync(list, segs.filter(Boolean).map(s => `file '${path.resolve(s)}'`).join('\n'))
await run(['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent])
segs.filter(Boolean).forEach(s => rmSync(s)); rmSync(list)
console.log(`\nvideo -> ${silent}  (${((Date.now() - t0) / 1000).toFixed(0)}s)`)

const page = await openPage()
const hasAudio = await page.evaluate(() => typeof window.buildAudio === 'function')
if (hasAudio) {
  const b64 = await page.evaluate(async dur => {
    const sr = 48000, ctx = new OfflineAudioContext(2, Math.ceil(sr * dur), sr)
    await window.buildAudio(ctx)
    const b = await ctx.startRendering(), L = b.getChannelData(0), R = b.getChannelData(b.numberOfChannels > 1 ? 1 : 0)
    const i16 = new Int16Array(L.length * 2)
    for (let i = 0; i < L.length; i++) { i16[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; i16[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767 }
    const u8 = new Uint8Array(i16.buffer); let s = ''
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000))
    return btoa(s)
  }, V.duration)
  const pcm = base + '.pcm'; writeFileSync(pcm, Buffer.from(b64, 'base64'))
  await run(['-v', 'error', '-y', '-i', silent, '-f', 's16le', '-ar', '48000', '-ac', '2', '-i', pcm,
    '-af', 'loudnorm=I=-18:TP=-1.5:LRA=11', '-ar', '48000', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', out])
  rmSync(pcm); console.log('with audio ->', out)
}
await browser.close()
