// Synth SFX bed for raveproof-product.mp4: transition whooshes, caption ticks, phone pops, end-card bells.
// Usage: node videos/tools/product-sfx.mjs out.wav   (then mux with the BGM track via ffmpeg; see README)
import { writeFileSync } from 'node:fs'

const sr = 48000, DUR = 27.5, N = Math.ceil(sr * DUR)
const L = new Float32Array(N), R = new Float32Array(N)
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
let _seed = 20261223
const rnd = () => { _seed = (_seed * 1664525 + 1013904223) >>> 0; return _seed / 4294967296 }
const panGains = p => { const a = (clamp(p, -1, 1) + 1) * Math.PI / 4; return [Math.cos(a), Math.sin(a)] }
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12)

function whoosh(center, dur, vol, f0, f1, pan0 = -0.2, pan1 = 0.2) {
  const start = Math.round((center - dur / 2) * sr), len = Math.round(dur * sr)
  let low = 0, band = 0, low2 = 0, band2 = 0
  for (let i = 0; i < len; i++) {
    const idx = start + i; if (idx < 0 || idx >= N) continue
    const u = i / len, env = Math.pow(Math.sin(Math.PI * u), 1.7)
    const cut = f0 * Math.pow(f1 / f0, u), f = 2 * Math.sin(Math.PI * Math.min(cut, sr * 0.16) / sr)
    const x = rnd() * 2 - 1
    low += f * band; const high = x - low - 0.9 * band; band += f * high
    low2 += f * band2; const high2 = band - low2 - 0.9 * band2; band2 += f * high2
    const y = band2 * env * vol
    const [gl, gr] = panGains(pan0 + (pan1 - pan0) * u)
    L[idx] += y * gl; R[idx] += y * gr
  }
}
function pop(when, vol, f0 = 300, f1 = 120, pan = 0) {
  const start = Math.round(when * sr), len = Math.round(0.18 * sr)
  let phase = 0
  const [gl, gr] = panGains(pan)
  for (let i = 0; i < len; i++) {
    const idx = start + i; if (idx >= N) break
    const t = i / sr, u = i / len
    const f = f0 * Math.pow(f1 / f0, u)
    phase += 2 * Math.PI * f / sr
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 24)
    const y = (Math.sin(phase) * 0.9 + (rnd() * 2 - 1) * 0.12 * Math.exp(-t * 90)) * env * vol
    L[idx] += y * gl; R[idx] += y * gr
  }
}
function tick(when, vol, pan = 0) {
  const start = Math.round(when * sr), len = Math.round(0.045 * sr)
  const [gl, gr] = panGains(pan)
  for (let i = 0; i < len; i++) {
    const idx = start + i; if (idx >= N) break
    const t = i / sr
    const y = (Math.sin(2 * Math.PI * 1650 * t) * 0.7 + (rnd() * 2 - 1) * 0.25) * Math.exp(-t * 120) * vol
    L[idx] += y * gl; R[idx] += y * gr
  }
}
function bell(when, midi, dur = 1.6, vol = 0.05, pan = 0) {
  const start = Math.round(when * sr), len = Math.round(dur * sr), f = midiHz(midi)
  const [gl, gr] = panGains(pan)
  for (let i = 0; i < len; i++) {
    const idx = start + i; if (idx >= N) break
    const t = i / sr
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 3.6 / dur)
    const y = (Math.sin(2 * Math.PI * f * t) + 0.28 * Math.sin(2 * Math.PI * f * 2.004 * t) + 0.1 * Math.sin(2 * Math.PI * f * 3.01 * t)) * env * vol
    L[idx] += y * gl; R[idx] += y * gr
  }
}

whoosh(0.2, 0.55, 0.10, 300, 1700, -0.25, 0.25)
pop(0.08, 0.07, 260, 110, 0)
bell(0.05, 77, 1.4, 0.03, -0.15)

const cuts = [2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20, 22.5]
cuts.forEach((c, i) => {
  const dir = i % 2 ? -1 : 1
  whoosh(c - 0.02, 0.46, 0.10, 420, 2300, -0.3 * dir, 0.3 * dir)
  pop(c + 0.005, 0.055, 240, 100, 0.1 * dir)
  tick(c + 0.125, 0.026, -0.2 * dir)
})

// shot 8: the two phone frames settle in
pop(17.69, 0.05, 520, 260, -0.25); tick(17.70, 0.03, -0.25)
pop(17.82, 0.05, 620, 300, 0.25); tick(17.83, 0.03, 0.25)

// end card: big airy whoosh, rising bell chord, URL pill pop, sparkle
whoosh(24.95, 0.9, 0.125, 380, 2600, -0.3, 0.3)
;[77, 81, 84, 89].forEach((m, i) => bell(25.40 + i * 0.06, m, 1.6, 0.034 - i * 0.003, (i - 1.5) * 0.22))
pop(25.66, 0.10, 320, 130, 0); tick(25.665, 0.04, 0)
bell(25.98, 89, 1.3, 0.03, 0.12); bell(26.02, 84, 1.3, 0.022, -0.12)
;[25.86, 25.92, 25.98, 26.04, 26.10].forEach((t, i) => tick(t, 0.016, (i - 2) * 0.15))

// fade tail to zero over the last 0.25 s, normalise, write 16-bit stereo WAV
let peak = 0, sum = 0
for (let i = 0; i < N; i++) {
  const g = Math.min(1, (N - 1 - i) / (0.25 * sr))
  L[i] *= g; R[i] *= g
  const a = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (a > peak) peak = a
}
const gain = peak > 0.9 ? 0.9 / peak : 1
const pcm = Buffer.alloc(44 + N * 4)
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + N * 4, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16)
pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22); pcm.writeUInt32LE(sr, 24); pcm.writeUInt32LE(sr * 4, 28)
pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N; i++) {
  const l = clamp(L[i] * gain, -1, 1), r = clamp(R[i] * gain, -1, 1)
  pcm.writeInt16LE(Math.round(l * 32767), 44 + i * 4); pcm.writeInt16LE(Math.round(r * 32767), 46 + i * 4)
  sum += l * l + r * r
}
const out = process.argv[2]
if (!out) { console.error('usage: node product-sfx.mjs out.wav'); process.exit(1) }
writeFileSync(out, pcm)
console.log(`sfx -> ${out}  ${(pcm.length / 1024).toFixed(0)} kB  peak ${(peak * gain).toFixed(3)}  rms ${Math.sqrt(sum / (N * 2)).toFixed(3)}`)
