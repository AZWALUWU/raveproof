'use strict';

// ---------- tiny synth kit (same style as the promo film) ----------
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function makeNoise(ctx, seconds, seed) {
  const len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), rnd = mulberry32(seed);
  for (let i = 0; i < len; i++) d[i] = rnd() * 2 - 1;
  return buf;
}
function panTo(ctx, node, out, pan) {
  if (ctx.createStereoPanner && pan) { const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); node.connect(p); p.connect(out); }
  else node.connect(out);
}
function toneNote(ctx, out, when, freq, dur, o = {}) {
  const { type = 'sine', vol = 0.1, attack = 0.005, pan = 0 } = o;
  const osc = ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, when);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(vol, when + Math.max(0.003, Math.min(attack, dur * 0.5)));
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(g); panTo(ctx, g, out, pan);
  osc.start(when); osc.stop(when + dur + 0.04);
}
function bell(ctx, out, when, midi, dur = 1.6, vol = 0.05, pan = 0) {
  const f = midiHz(midi);
  toneNote(ctx, out, when, f, dur, { vol, attack: 0.005, pan });
  toneNote(ctx, out, when, f * 2.004, dur * 0.55, { vol: vol * 0.26, pan: -pan });
  toneNote(ctx, out, when, f * 3.01, dur * 0.28, { vol: vol * 0.1, pan });
}
function pluck(ctx, out, when, midi, dur = 0.42, vol = 0.085, pan = 0, bright = 2600) {
  const freq = midiHz(midi);
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq;
  const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq * 2.004;
  const g2 = ctx.createGain(); g2.gain.value = 0.16; o2.connect(g2);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass';
  f.frequency.setValueAtTime(bright, when); f.frequency.exponentialRampToValueAtTime(Math.max(420, bright * 0.32), when + dur);
  o.connect(f); g2.connect(f);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  f.connect(g); panTo(ctx, g, out, pan);
  o.start(when); o2.start(when); o.stop(when + dur + 0.04); o2.stop(when + dur + 0.04);
}
function bassNote(ctx, out, when, midi, dur = 0.4, vol = 0.16) {
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = midiHz(midi);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 340;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.014); g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(f); f.connect(g); g.connect(out); o.start(when); o.stop(when + dur + 0.04);
}
function padChord(ctx, out, when, midis, dur, vol = 0.04, cutoff = 950) {
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = 0.5;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.35);
  g.gain.setValueAtTime(vol, when + dur - 0.12); g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.7);
  f.connect(g); g.connect(out);
  midis.forEach(m => {
    const pg = ctx.createGain(); pg.gain.value = 0.5; pg.connect(f);
    for (const det of [-7, 7]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = midiHz(m); o.detune.value = det;
      o.connect(pg); o.start(when); o.stop(when + dur + 0.85);
    }
  });
}
function noiseHit(ctx, out, noise, when, o = {}) {
  const { dur = 0.09, vol = 0.05, type = 'highpass', freq = 6000, q = 0.7, freqEnd = null, pan = 0, panEnd = null, attack = 0.002, offset = 0 } = o;
  const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, when); f.Q.value = q;
  if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, when + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + attack); g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  src.connect(f); f.connect(g);
  if (ctx.createStereoPanner && (pan || panEnd !== null)) {
    const p = ctx.createStereoPanner(); p.pan.setValueAtTime(pan, when); if (panEnd !== null) p.pan.linearRampToValueAtTime(panEnd, when + dur);
    g.connect(p); p.connect(out);
  } else g.connect(out);
  src.start(when, (offset % 1) * 1.3); src.stop(when + dur + 0.04);
}
function kick(ctx, out, when, vol = 0.3) {
  const o = ctx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(155, when); o.frequency.exponentialRampToValueAtTime(48, when + 0.11);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, when + 0.26);
  o.connect(g); g.connect(out); o.start(when); o.stop(when + 0.29);
}
function uiTick(ctx, out, noise, when, o = {}) {
  const { vol = 0.045, freq = 1050, pan = 0 } = o;
  noiseHit(ctx, out, noise, when, { dur: 0.026, vol: vol * 0.8, type: 'highpass', freq: 1900, pan, offset: 0.11 });
  toneNote(ctx, out, when, freq, 0.07, { type: 'sine', vol: vol * 0.7, attack: 0.003, pan });
}
function whoosh(ctx, out, noise, when, o = {}) {
  const { dur = 0.55, vol = 0.05, from = 440, to = 1800, panFrom = -0.4, panTo = 0.4 } = o;
  noiseHit(ctx, out, noise, when, { dur, vol, type: 'bandpass', freq: from, freqEnd: to, q: 1.1, pan: panFrom, panEnd: panTo, attack: dur * 0.42, offset: 0.37 });
}
function landTock(ctx, out, noise, when, vol = 0.075, pan = 0) {
  const o = ctx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(220, when); o.frequency.exponentialRampToValueAtTime(110, when + 0.07);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, when + 0.14);
  o.connect(g); panTo(ctx, g, out, pan); o.start(when); o.stop(when + 0.17);
  noiseHit(ctx, out, noise, when, { dur: 0.04, vol: vol * 0.5, type: 'bandpass', freq: 900, q: 1.2, pan, offset: 0.23 });
}

// ---------- the 12 s loop at 120 BPM ----------
function scheduleEng(ctx, out, DUR) {
  const beat = 0.5, bar = 2.0, noise = makeNoise(ctx, 2.2, 12122026);
  const BARS = [
    { bass: 41, pad: [53, 57, 60, 65], arp: [65, 69, 72, 69, 65, 69, 72, 77] }, // F
    { bass: 36, pad: [52, 55, 60, 64], arp: [64, 67, 72, 67, 64, 67, 72, 76] }, // C
    { bass: 38, pad: [50, 53, 57, 62], arp: [62, 65, 69, 65, 62, 65, 69, 74] }, // Dm
    { bass: 34, pad: [46, 50, 53, 58], arp: [58, 62, 65, 62, 58, 62, 65, 70] }, // Bb
    { bass: 41, pad: [53, 57, 60, 65], arp: [65, 69, 72, 69, 65, 69, 72, 77] }, // F
    { bass: 36, pad: [52, 55, 60, 64], arp: [64, 67, 72, 67, 64, 67, 72, 76] }, // C
  ];
  const vel = [1, 0.62, 0.84, 0.6, 0.95, 0.72, 0.88, 0.6];
  for (let b = 0; b < 6; b++) {
    const tb = b * bar, ch = BARS[b];
    padChord(ctx, out, tb, ch.pad, bar, 0.04, 980);
    for (let j = 0; j < 8; j++) {
      const tj = tb + j * (beat / 2);
      pluck(ctx, out, tj, ch.arp[j], 0.42, 0.082 * vel[j], j % 2 ? 0.28 : -0.28, 2700);
      if (b >= 4 && j % 2 === 0) pluck(ctx, out, tj, ch.arp[j] + 12, 0.3, 0.026, j % 2 ? -0.38 : 0.38, 3400);
    }
    // drums: 4-on-the-floor kick, backbeat snaps, 8th hats + 16th shakers
    for (let q = 0; q < 4; q++) kick(ctx, out, tb + q * beat, q === 0 ? 0.30 : 0.275);
    kick(ctx, out, tb + 3.25 * beat, 0.14);
    for (const off of [0.5, 1.5]) {
      const tc = tb + off;
      noiseHit(ctx, out, noise, tc, { dur: 0.11, vol: 0.06, type: 'bandpass', freq: 1750, q: 1.3, pan: 0.08, offset: 0.12 });
      noiseHit(ctx, out, noise, tc + 0.016, { dur: 0.08, vol: 0.04, type: 'bandpass', freq: 2150, q: 1.4, pan: 0.08, offset: 0.31 });
    }
    for (let h = 0; h < 8; h++) {
      noiseHit(ctx, out, noise, tb + h * (beat / 2), { dur: h % 2 ? 0.05 : 0.03, vol: h % 2 ? 0.046 : 0.024, type: 'highpass', freq: 6600, pan: h % 2 ? 0.3 : -0.18, offset: 0.05 + h * 0.061 });
    }
    for (let s = 0; s < 8; s++) {
      noiseHit(ctx, out, noise, tb + s * (beat / 2) + beat / 4, { dur: 0.026, vol: 0.017, type: 'highpass', freq: 7800, pan: -0.32, offset: 0.18 + s * 0.047 });
    }
    // bass: root-drive eighths with octave pops
    const root = ch.bass;
    const pat = [[0, 0, 0.40, 0.16], [0.5, 0, 0.3, 0.12], [0.75, 12, 0.22, 0.065], [1.5, 0, 0.36, 0.14], [2.0, 0, 0.34, 0.14], [2.5, 12, 0.2, 0.06], [2.75, 0, 0.24, 0.1], [3.5, 0, 0.32, 0.13], [3.75, 12, 0.2, 0.06]];
    for (const [st, tr, dur, v] of pat) bassNote(ctx, out, tb + st * beat, root + tr, dur, v);
  }

  // hero contacts (rising scale D5 E5 G5 A5 D6) + clicks + landing tocks
  const contact = [74, 76, 79, 81, 86];
  for (let i = 0; i < 5; i++) {
    const tp = [0.06, 2.00, 4.40, 6.80, 9.12][i];
    uiTick(ctx, out, noise, tp, { vol: 0.055, freq: 900 + i * 70, pan: (i % 2 ? 0.2 : -0.2) });
    bell(ctx, out, tp + 0.03, contact[i], 0.9, 0.055, i % 2 ? 0.2 : -0.2);
    bell(ctx, out, tp + 0.12, contact[i] + 7, 0.7, 0.03, i % 2 ? -0.25 : 0.25);
    pluck(ctx, out, tp + 0.03, contact[i] + 12, 0.4, 0.05, 0, 3800);
  }
  for (let i = 1; i < 5; i++) landTock(ctx, out, noise, HERO.L[i], 0.075, i % 2 ? 0.16 : -0.16);
  landTock(ctx, out, noise, 0, 0.07, 0); // loop landing at the seam

  // travel whooshes + final arc reveal / dive
  const legs = [
    [HERO.D[0], HERO.L[1] - HERO.D[0], -0.35, 0.35, 0.042],
    [HERO.D[1], HERO.L[2] - HERO.D[1], 0.35, -0.35, 0.042],
    [HERO.D[2], HERO.L[3] - HERO.D[2], -0.35, 0.35, 0.04],
    [HERO.D[3], HERO.L[4] - HERO.D[3], 0.35, -0.35, 0.038],
  ];
  for (const [t0, len, pf, pt, v] of legs) {
    whoosh(ctx, out, noise, t0 + 0.03, { dur: len * 0.88, vol: v, from: 480, to: 2000, panFrom: pf, panTo: pt });
  }
  // big loop arc: lift-off whoosh, apex reveal shimmer, dive whoosh
  whoosh(ctx, out, noise, FINAL_START + 0.04, { dur: 0.95, vol: 0.058, from: 420, to: 2800, panFrom: -0.35, panTo: 0.5 });
  [77, 81, 84, 89].forEach((m, i) => bell(ctx, out, 10.74 + i * 0.055, m, 1.5, 0.042 - i * 0.004, (i - 1.5) * 0.24));
  toneNote(ctx, out, 10.74, midiHz(41), 0.3, { type: 'triangle', vol: 0.07, attack: 0.006 });
  whoosh(ctx, out, noise, 11.34, { dur: 0.56, vol: 0.052, from: 2400, to: 430, panFrom: 0.42, panTo: -0.4 });
}

async function buildAudio(ctx) {
  const sr = ctx.sampleRate, DUR = 12, TAIL = 2.6;
  const inner = new OfflineAudioContext(2, Math.ceil(sr * (DUR + TAIL)), sr);
  const master = inner.createGain(); master.gain.value = 0.86;
  const comp = inner.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 14; comp.ratio.value = 3; comp.attack.value = 0.008; comp.release.value = 0.18;
  master.connect(comp); comp.connect(inner.destination);
  scheduleEng(inner, master, DUR);
  const rendered = await inner.startRendering();
  const N = Math.round(sr * DUR), buf = ctx.createBuffer(2, N, sr);
  let peak = 0;
  for (let ch = 0; ch < 2; ch++) {
    const s = rendered.getChannelData(Math.min(ch, rendered.numberOfChannels - 1));
    const d = buf.getChannelData(ch);
    for (let i = 0; i < N; i++) {
      const v = s[i] + (i + N < s.length ? s[i + N] : 0);
      d[i] = v; const a = Math.abs(v); if (a > peak) peak = a;
    }
  }
  if (peak > 0.92) {
    const g = 0.92 / peak;
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < N; i++) d[i] *= g; }
  }
  const src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination); src.start(0);
}
