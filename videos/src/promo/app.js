'use strict';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const DURATION = 60;
const RENDER = new URLSearchParams(location.search).has('render');
if (RENDER) document.body.classList.add('render');

function shotDuration(i) { return i + 1 < SHOTS.length ? SHOTS[i + 1].start - SHOTS[i].start : DURATION - SHOTS[i].start; }

function seek(time) {
  let t = ((time % DURATION) + DURATION) % DURATION;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
  let idx = 0;
  for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].start) idx = i;
  const cur = SHOTS[idx], next = SHOTS[idx + 1];
  cur.draw(ctx, t, t - cur.start, shotDuration(idx));
  const F = 0.56;
  if (next && t > next.start - F / 2) {
    const p = smooth((t - (next.start - F / 2)) / F);
    ctx.save(); ctx.globalAlpha = clamp(p);
    next.draw(ctx, t, t - next.start, shotDuration(idx + 1));
    ctx.restore();
  }
  ctx.restore();
}

window.VIDEO = { w: W, h: H, duration: DURATION };
window.seek = seek;
window.ready = Promise.all([
  document.fonts.load("500 40px 'Inter'"), document.fonts.load("700 40px 'Inter'"), document.fonts.load("800 40px 'Inter'"),
  document.fonts.load("600 60px 'Fraunces'"), document.fonts.load("italic 600 60px 'Fraunces'"),
]).then(() => document.fonts.ready).then(() => { seek(0); return true; });
seek(0);

if (!RENDER) {
  const playBtn = document.getElementById('play'), scrub = document.getElementById('scrub'), clock = document.getElementById('clock');
  let offset = 0, playing = false, audioCtx = null, buffer = null, source = null, startAt = 0, rendering = false;
  const now = () => playing ? (offset + audioCtx.currentTime - startAt) % DURATION : offset;
  playBtn.addEventListener('click', async () => {
    if (playing) { offset = now(); playing = false; playBtn.textContent = 'Play'; if (source) { try { source.stop(); } catch (e) {} source = null; } return; }
    audioCtx = audioCtx || new AudioContext({ sampleRate: 48000 });
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    if (!buffer && !rendering) {
      rendering = true; playBtn.textContent = 'Rendering audio…';
      const off = new OfflineAudioContext(2, Math.ceil(48000 * DURATION), 48000);
      await buildAudio(off); buffer = await off.startRendering(); rendering = false;
    }
    if (buffer) { source = audioCtx.createBufferSource(); source.buffer = buffer; source.loop = true; source.connect(audioCtx.destination); source.start(0, offset % DURATION); startAt = audioCtx.currentTime; }
    playing = true; playBtn.textContent = 'Pause';
  });
  scrub.addEventListener('input', () => { offset = +scrub.value; if (playing) { try { source.stop(); } catch (e) {} source = null; playing = false; playBtn.textContent = 'Play'; } seek(offset); });
  function loop() { const t = now(); seek(t); scrub.value = t; clock.textContent = t.toFixed(1) + 's'; requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
}
