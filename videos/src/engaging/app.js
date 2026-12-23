'use strict';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const RENDER = new URLSearchParams(location.search).has('render');
if (RENDER) document.body.classList.add('render');

window.VIDEO = { w: W, h: H, duration: DUR };
window.seek = seek;
window.ready = Promise.all([
  document.fonts.load("500 40px 'Inter'"), document.fonts.load("700 40px 'Inter'"), document.fonts.load("800 40px 'Inter'"),
  document.fonts.load("500 60px 'Fraunces'"), document.fonts.load("600 60px 'Fraunces'"),
  document.fonts.load("italic 500 60px 'Fraunces'"),
]).then(() => document.fonts.ready).then(() => { seek(0); return true; });
seek(0);

if (!RENDER) {
  const playBtn = document.getElementById('play'), scrub = document.getElementById('scrub'), clock = document.getElementById('clock');
  let offset = 0, playing = false, audioCtx = null, buffer = null, source = null, startAt = 0, rendering = false;
  const now = () => playing ? (offset + audioCtx.currentTime - startAt) % DUR : offset;
  playBtn.addEventListener('click', async () => {
    if (playing) { offset = now(); playing = false; playBtn.textContent = 'Play'; if (source) { try { source.stop(); } catch (e) {} source = null; } return; }
    audioCtx = audioCtx || new AudioContext({ sampleRate: 48000 });
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    if (!buffer && !rendering) {
      rendering = true; playBtn.textContent = 'Rendering audio…';
      const off = new OfflineAudioContext(2, Math.ceil(48000 * DUR), 48000);
      await buildAudio(off); buffer = await off.startRendering(); rendering = false;
    }
    if (buffer) { source = audioCtx.createBufferSource(); source.buffer = buffer; source.loop = true; source.connect(audioCtx.destination); source.start(0, offset % DUR); startAt = audioCtx.currentTime; }
    playing = true; playBtn.textContent = 'Pause';
  });
  scrub.addEventListener('input', () => { offset = +scrub.value; if (playing) { try { source.stop(); } catch (e) {} source = null; playing = false; playBtn.textContent = 'Play'; } seek(offset); });
  function loop() { const t = now(); seek(t); scrub.value = t; clock.textContent = t.toFixed(1) + 's'; requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
}
