'use strict';

const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function makeNoise(ctx, seconds, seed) {
  const len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), rnd = mulberry32(seed);
  for (let i = 0; i < len; i++) d[i] = rnd() * 2 - 1;
  return buf;
}
function connectPanned(ctx, node, out, pan) {
  if (ctx.createStereoPanner && pan) { const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); node.connect(p); p.connect(out); }
  else node.connect(out);
}
function toneNote(ctx, out, when, freq, dur, o = {}) {
  const { type = 'sine', vol = 0.1, attack = 0.005, filterFreq = 0, pan = 0, detune = 0, vibrato = 0 } = o;
  const osc = ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, when); osc.detune.value = detune;
  let tail = osc;
  if (filterFreq) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(filterFreq, when); osc.connect(f); tail = f; }
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(vol, when + Math.max(0.003, Math.min(attack, dur * 0.5)));
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  tail.connect(g); connectPanned(ctx, g, out, pan);
  osc.start(when); osc.stop(when + dur + 0.04);
}
function bell(ctx, out, when, midi, dur = 1.8, vol = 0.055, pan = 0) {
  const f = midiHz(midi);
  toneNote(ctx, out, when, f, dur, { type: 'sine', vol, attack: 0.006, pan });
  toneNote(ctx, out, when, f * 2.005, dur * 0.55, { type: 'sine', vol: vol * 0.26, attack: 0.005, pan: -pan });
  toneNote(ctx, out, when, f * 3.01, dur * 0.28, { type: 'sine', vol: vol * 0.1, attack: 0.004, pan });
}
function pluck(ctx, out, when, midi, dur = 0.52, vol = 0.12, pan = 0, bright = 2500) {
  const freq = midiHz(midi);
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq;
  const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq * 2.004;
  const g2 = ctx.createGain(); g2.gain.value = 0.16; o2.connect(g2);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass';
  f.frequency.setValueAtTime(bright, when); f.frequency.exponentialRampToValueAtTime(Math.max(420, bright * 0.32), when + dur);
  o.connect(f); g2.connect(f);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(vol, when + 0.007);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  f.connect(g); connectPanned(ctx, g, out, pan);
  o.start(when); o2.start(when); o.stop(when + dur + 0.04); o2.stop(when + dur + 0.04);
}
function bassNote(ctx, out, when, midi, dur = 0.5, vol = 0.17) {
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = midiHz(midi);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 280;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.018);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(f); f.connect(g); g.connect(out); o.start(when); o.stop(when + dur + 0.04);
}
function padChord(ctx, out, when, midis, dur, vol = 0.05, cutoff = 760) {
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = 0.5;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(vol, when + 0.45);
  g.gain.setValueAtTime(vol, when + dur - 0.15);
  g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.85);
  f.connect(g); g.connect(out);
  midis.forEach((m, i) => {
    const pan = (i / Math.max(1, midis.length - 1)) * 0.7 - 0.35;
    const pg = ctx.createGain(); pg.gain.value = 0.5; pg.connect(f);
    for (const det of [-8, 8]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = midiHz(m); o.detune.value = det;
      o.connect(pg); o.start(when); o.stop(when + dur + 1.0);
    }
  });
}
function noiseHit(ctx, out, noise, when, o = {}) {
  const { dur = 0.09, vol = 0.05, type = 'highpass', freq = 6000, q = 0.7, freqEnd = null, pan = 0, attack = 0.002, curve = 'exp', offset = 0 } = o;
  const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, when); f.Q.value = q;
  if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, when + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + attack);
  if (curve === 'exp') g.gain.exponentialRampToValueAtTime(0.0001, when + dur); else g.gain.linearRampToValueAtTime(0.0001, when + dur);
  src.connect(f); f.connect(g);
  if (ctx.createStereoPanner && (pan || o.panEnd !== undefined)) {
    const p = ctx.createStereoPanner(); p.pan.setValueAtTime(pan, when); if (o.panEnd !== undefined) p.pan.linearRampToValueAtTime(o.panEnd, when + dur);
    g.connect(p); p.connect(out);
  } else g.connect(out);
  src.start(when, offset * 1.3); src.stop(when + dur + 0.04);
}
function kick(ctx, out, when, vol = 0.34) {
  const o = ctx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(150, when); o.frequency.exponentialRampToValueAtTime(46, when + 0.13);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, when + 0.3);
  o.connect(g); g.connect(out); o.start(when); o.stop(when + 0.33);
}
function uiClick(ctx, out, noise, when, o = {}) {
  const { vol = 0.045, freq = 1050, pan = 0 } = o;
  noiseHit(ctx, out, noise, when, { dur: 0.028, vol: vol * 0.8, type: 'highpass', freq: 1800, pan, offset: 0.11 });
  toneNote(ctx, out, when, freq, 0.075, { type: 'sine', vol: vol * 0.7, attack: 0.003, pan });
}
function whoosh(ctx, out, noise, when, o = {}) {
  const { dur = 0.55, vol = 0.055, from = 420, to = 1700, panFrom = -0.45, panTo = 0.45 } = o;
  noiseHit(ctx, out, noise, when, { dur, vol, type: 'bandpass', freq: from, freqEnd: to, q: 1.1, pan: panFrom, panEnd: panTo, attack: dur * 0.42, curve: 'exp', offset: 0.37 });
}

function buildAudio(ctx) {
  const master = ctx.createGain(); master.gain.value = 0.9;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -17; comp.knee.value = 18; comp.ratio.value = 2.6; comp.attack.value = 0.012; comp.release.value = 0.24;
  master.connect(comp); comp.connect(ctx.destination);
  master.gain.setValueAtTime(0.0001, 0); master.gain.linearRampToValueAtTime(0.9, 0.06);
  master.gain.setValueAtTime(0.9, 58.1); master.gain.linearRampToValueAtTime(0.0001, 59.95);
  const noise = makeNoise(ctx, 2.4, 20261223);
  const out = master;

  // ---------- music bed: 104 BPM, 26 bars = 60.0 s ----------
  const bpm = 104, beat = 60 / bpm, barLen = beat * 4;
  const PROG = [
    { bass: 38, pad: [50, 57, 62, 66], arp: [74, 69, 66, 69, 74, 78, 74, 69] },  // D
    { bass: 35, pad: [47, 54, 57, 62], arp: [71, 66, 62, 66, 71, 74, 71, 66] },  // Bm7
    { bass: 43, pad: [43, 50, 55, 59], arp: [67, 62, 59, 62, 67, 71, 67, 62] },  // G
    { bass: 45, pad: [45, 52, 57, 61], arp: [69, 64, 61, 64, 69, 73, 69, 64] },  // A
  ];
  const vel = [1, 0.6, 0.82, 0.58, 0.95, 0.72, 0.86, 0.58];
  const totalBars = 26;
  for (let b = 0; b < totalBars; b++) {
    const tb = b * barLen, ch = PROG[b % 4];
    const intro = b < 2, closer = b >= 20;
    // pad
    padChord(ctx, out, tb, ch.pad, barLen, intro ? 0.058 : 0.05, intro ? 700 : 780);
    if (closer) padChord(ctx, out, tb, ch.pad.map(n => n + 12), barLen, 0.028, 1500);
    // arpeggio
    for (let j = 0; j < 8; j++) {
      if (intro && j % 2 === 1) continue;
      const t8 = tb + j * (beat / 2);
      const baseVol = intro ? 0.085 : 0.115;
      pluck(ctx, out, t8, ch.arp[j], 0.5, baseVol * vel[j], j % 2 ? 0.26 : -0.26, intro ? 1900 : 2500);
      if (closer && j % 2 === 0) pluck(ctx, out, t8, ch.arp[j] + 12, 0.36, 0.032, j % 2 ? -0.4 : 0.4, 3200);
    }
    // drums + bass enter after the open
    if (!intro) {
      const energy = closer ? 1.08 : 1;
      kick(ctx, out, tb, 0.32 * energy);
      kick(ctx, out, tb + 2 * beat, 0.30 * energy);
      if (closer) kick(ctx, out, tb + 3.5 * beat, 0.2);
      bassNote(ctx, out, tb, ch.bass, 0.52, 0.17);
      bassNote(ctx, out, tb + 2 * beat, ch.bass, 0.5, 0.15);
      bassNote(ctx, out, tb + 3.5 * beat, ch.bass + 12, 0.28, 0.055);
      // snaps on 2 and 4
      for (const b2 of [1, 3]) {
        noiseHit(ctx, out, noise, tb + b2 * beat, { dur: 0.1, vol: 0.055 * energy, type: 'bandpass', freq: 1750, q: 1.3, pan: 0.08, offset: 0.12 + b2 * 0.07 });
        noiseHit(ctx, out, noise, tb + b2 * beat + 0.017, { dur: 0.075, vol: 0.036 * energy, type: 'bandpass', freq: 2100, q: 1.4, pan: 0.08, offset: 0.31 });
      }
      // hats
      for (let h = 0; h < 8; h++) {
        if (closer ? true : h % 2 === 1) {
          noiseHit(ctx, out, noise, tb + h * (beat / 2), { dur: h % 2 === 1 ? 0.045 : 0.028, vol: h % 2 === 1 ? 0.04 * energy : 0.022 * energy, type: 'highpass', freq: 6400, pan: h % 2 ? 0.3 : -0.18, offset: 0.05 + h * 0.061 });
        }
      }
      // 16th shaker ghost
      for (let s = 0; s < 8; s++) noiseHit(ctx, out, noise, tb + s * (beat / 2) + beat / 4, { dur: 0.025, vol: 0.013 * energy, type: 'highpass', freq: 7600, pan: -0.32, offset: 0.2 + s * 0.047 });
    }
  }
  // end-card resolve: gentle extra chord + sparkle (bar 25 is D)
  padChord(ctx, out, 57.692, [62, 66, 69, 74], 2.1, 0.045, 1100);

  // ---------- sound effects, aligned with the visuals ----------
  // open: soft swell into brand moment
  whoosh(ctx, out, noise, 1.28, { dur: 0.7, vol: 0.04, from: 350, to: 1250, panFrom: -0.2, panTo: 0.25 });
  bell(ctx, out, 1.78, 74, 1.6, 0.038, -0.2); bell(ctx, out, 2.02, 78, 1.6, 0.032, 0.2); bell(ctx, out, 2.26, 81, 1.8, 0.03, 0);

  // scene changes (camera glide whooshes)
  const sceneChanges = [
    [5.18, 0.05, 480, 1500, -0.3, 0.3], [13.6, 0.048, 520, 1650, 0.3, -0.3], [22.15, 0.048, 460, 1500, -0.3, 0.3],
    [30.35, 0.048, 500, 1700, 0.3, -0.3], [38.55, 0.048, 450, 1550, -0.3, 0.3], [46.68, 0.062, 380, 1850, -0.25, 0.25],
    [53.72, 0.046, 500, 1400, 0.3, -0.25],
  ];
  for (const [t0, v, f0, f1, p0, p1] of sceneChanges) whoosh(ctx, out, noise, t0, { dur: 0.62, vol: v, from: f0, to: f1, panFrom: p0, panTo: p1 });
  // title transitions little lift
  for (const t0 of [7.18, 15.43, 24.0, 32.08, 40.3]) whoosh(ctx, out, noise, t0, { dur: 0.42, vol: 0.03, from: 650, to: 1900, panFrom: 0.2, panTo: -0.2 });

  // form typing ticks (34 cps from 9.35 s to ~12.45 s)
  const typeStart = 7.35 + 2.0, cps = 33.5;
  for (let i = 0; i < FORM_QUOTE.length; i++) {
    if (FORM_QUOTE[i] === ' ') continue;
    const tt = typeStart + i / cps;
    noiseHit(ctx, out, noise, tt, { dur: 0.022, vol: 0.023, type: 'bandpass', freq: 1900 + (i % 5) * 160, q: 1.8, pan: ((i % 3) - 1) * 0.12, offset: (i * 0.037) % 1 });
  }
  // star click + submit + success chime
  uiClick(ctx, out, noise, 7.35 + 1.82, { vol: 0.055, freq: 1240 });
  bell(ctx, out, 7.35 + 1.86, 81, 0.5, 0.03, 0.2);
  uiClick(ctx, out, noise, 7.35 + 5.3, { vol: 0.06, freq: 880 });
  bell(ctx, out, 7.35 + 5.48, 74, 0.9, 0.042, -0.1); bell(ctx, out, 7.35 + 5.62, 81, 0.9, 0.036, 0.15); bell(ctx, out, 7.35 + 5.76, 86, 1.2, 0.034, 0);

  // inbox approve + feature clicks
  uiClick(ctx, out, noise, 15.6 + 1.25, { vol: 0.055, freq: 760, pan: 0.15 });
  bell(ctx, out, 15.6 + 1.34, 69, 0.7, 0.036, 0.1); bell(ctx, out, 15.6 + 1.46, 74, 0.9, 0.034, 0.1);
  uiClick(ctx, out, noise, 15.6 + 2.65, { vol: 0.05, freq: 1180, pan: 0.2 });
  bell(ctx, out, 15.6 + 2.7, 81, 0.6, 0.028, 0.2);

  // wall editor clicks: midnight, editorial, sage accent
  uiClick(ctx, out, noise, 24.15 + 1.25, { vol: 0.05, freq: 660, pan: -0.2 });
  bassNote(ctx, out, 24.15 + 1.25, 38, 0.5, 0.09);
  uiClick(ctx, out, noise, 24.15 + 2.7, { vol: 0.05, freq: 740, pan: -0.2 });
  bassNote(ctx, out, 24.15 + 2.7, 45, 0.5, 0.085);
  uiClick(ctx, out, noise, 24.15 + 4.2, { vol: 0.05, freq: 930, pan: -0.1 });
  bell(ctx, out, 24.15 + 4.26, 74, 0.7, 0.034, -0.1); bell(ctx, out, 24.15 + 4.4, 79, 0.8, 0.03, 0.1);

  // embed copy click + stagger ticks
  uiClick(ctx, out, noise, 32.25 + 1.15, { vol: 0.06, freq: 1040, pan: 0.2 });
  bell(ctx, out, 32.25 + 1.24, 76, 0.55, 0.034, 0.15); bell(ctx, out, 32.25 + 1.36, 83, 0.8, 0.032, 0.15);
  for (let i = 0; i < 3; i++) uiClick(ctx, out, noise, 32.25 + 1.42 + i * 0.13, { vol: 0.032, freq: 620 + i * 130, pan: -0.1 + i * 0.18 });

  // analytics hover tick
  uiClick(ctx, out, noise, 40.45 + 3.0, { vol: 0.038, freq: 1320, pan: 0.25 });
  bell(ctx, out, 40.45 + 3.05, 86, 0.45, 0.024, 0.25);

  // closer word changes: light pitched ticks that climb the scale
  const closerNotes = [74, 76, 78, 81, 83, 86];
  for (let i = 0; i < 6; i++) {
    const tw = 46.8 + i * 0.72 + 0.04;
    if (i > 0) uiClick(ctx, out, noise, tw, { vol: 0.028, freq: 700 + i * 90, pan: i % 2 ? 0.2 : -0.2 });
    bell(ctx, out, tw, closerNotes[i], 0.5, 0.024, i % 2 ? 0.22 : -0.22);
  }
  // closer tagline lift: shimmer
  whoosh(ctx, out, noise, 51.35, { dur: 0.7, vol: 0.04, from: 700, to: 2400, panFrom: 0.25, panTo: -0.25 });
  bell(ctx, out, 51.45, 81, 1.4, 0.036, -0.15); bell(ctx, out, 51.6, 86, 1.6, 0.034, 0.15);

  // end card chime (D major arpeggio) at ~54.35 s
  [74, 78, 81, 86].forEach((m, i) => bell(ctx, out, 53.85 + 0.52 + i * 0.11, m, 2.0 - i * 0.15, 0.05 - i * 0.005, (i - 1.5) * 0.18));
  bell(ctx, out, 53.85 + 1.35, 90, 1.8, 0.03, 0.24);
}
