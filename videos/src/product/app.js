'use strict';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const buf = document.createElement('canvas'); buf.width = W; buf.height = H;
const bctx = buf.getContext('2d');
const IMG = {};
const IMG_LIST = [
  'landing-hero.jpg', 'form.jpg', 'dashboard-inbox.jpg', 'wall-light.jpg', 'wall-editorial.jpg',
  'embed-snippet.jpg', 'embed-reviews.jpg', 'mobile-wall.png', 'mobile-form.png',
  'dashboard-analytics.jpg', 'dashboard-upgrade.jpg',
];
const RENDER = new URLSearchParams(location.search).has('render');
if (RENDER) document.body.classList.add('render');

window.VIDEO = { w: W, h: H, duration: PRODUCT.DUR };

function renderVisual(c, idx, u, t) {
  const s = SHOTS[idx];
  if (s.type === 'duo') drawDuoVisual(c, u, t);
  else if (s.type === 'end') drawEndVisual(c, u, t);
  else drawProductCapture(c, s, u);
}

function seek(time) {
  const DUR = PRODUCT.DUR;
  const t = Math.max(0, Math.min(DUR - 1e-4, time));
  const i = Math.max(0, Math.min(PRODUCT.N - 1, Math.floor(t / PRODUCT.SHOT)));
  const u = t - i * PRODUCT.SHOT, s = SHOTS[i];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.fillStyle = '#130E1A'; ctx.fillRect(0, 0, W, H);

  const inXf = i > 0 && u < PRODUCT.XF;
  if (i === 0) {
    renderVisual(bctx, 0, u, t);
    const k = smooth(seg(t, 0, 0.32));
    ctx.save(); ctx.globalAlpha = k; ctx.drawImage(buf, 0, 0); ctx.restore();
  } else if (inXf) {
    renderVisual(ctx, i - 1, PRODUCT.SHOT, i * PRODUCT.SHOT);
    renderVisual(bctx, i, u, t);
    const k = smooth(u / PRODUCT.XF);
    ctx.save(); ctx.globalAlpha = k; ctx.drawImage(buf, 0, 0); ctx.restore();
  } else {
    renderVisual(ctx, i, u, t);
  }

  if (s.type === 'end') {
    if (inXf) {
      const k = smooth(u / PRODUCT.XF);
      ctx.save(); ctx.globalAlpha = 1 - k;
      drawProductChrome(ctx, SHOTS[i - 1], 1);
      drawProductBar(ctx, i - 1, PRODUCT.SHOT, 1);
      ctx.restore();
    }
    return;
  }
  drawProductChrome(ctx, s, 1);
  drawProductBar(ctx, i, u, 1);
}

function loadImage(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => {
      const done = () => { IMG[src] = im; res(); };
      if (im.decode) im.decode().then(done, done); else done();
    };
    im.onerror = () => rej(new Error('image failed: ' + src));
    im.src = 'captures/' + src;
  });
}

window.ready = Promise.all([
  document.fonts.load("500 40px 'Inter'"), document.fonts.load("640 40px 'Inter'"), document.fonts.load("700 40px 'Inter'"),
  document.fonts.load("780 40px 'Inter'"), document.fonts.load("800 40px 'Inter'"),
  document.fonts.load("500 60px 'Fraunces'"), document.fonts.load("600 60px 'Fraunces'"),
  document.fonts.load("italic 600 60px 'Fraunces'"),
  ...IMG_LIST.map(loadImage),
]).then(() => document.fonts.ready).then(() => { seek(0); return true; });
seek(0);

if (!RENDER) {
  const playBtn = document.getElementById('play'), scrub = document.getElementById('scrub'), clock = document.getElementById('clock');
  let playing = false, offset = 0, startAt = 0;
  const now = () => playing ? (offset + (performance.now() - startAt) / 1000) % PRODUCT.DUR : offset;
  playBtn.addEventListener('click', () => {
    if (playing) { offset = now(); playing = false; playBtn.textContent = 'Play'; }
    else { playing = true; startAt = performance.now(); playBtn.textContent = 'Pause'; }
  });
  scrub.addEventListener('input', () => { offset = +scrub.value; playing = false; playBtn.textContent = 'Play'; seek(offset); });
  function loop() {
    const t = now(); seek(t); scrub.value = t; clock.textContent = t.toFixed(1) + 's';
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
