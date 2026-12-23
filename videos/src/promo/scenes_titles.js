'use strict';

function shotOpen(ctx, t, u, dur) {
  drawCreamBg(ctx, t);
  const a = Math.min(smooth(seg(u, 0.06, 0.46)), 1 - smooth(seg(u, 1.18, 1.46)));
  const s = lerp(0.965, 1, easeOut(seg(u, 0, 0.8)));
  const rise = lerp(22, 0, easeOut(seg(u, 0.06, 0.6)));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
  text(ctx, 'Introducing', W / 2, H / 2 - 8 + rise, { size: 56, weight: 520, color: C.ink, align: 'center', alpha: a, tracking: -1.6 });
  const lw = 96 * easeOut(seg(u, 0.18, 0.85));
  fillRR(ctx, W / 2 - lw / 2, H / 2 + 34, lw, 6, 3, rgba(C.coral, 0.9 * a));
  text(ctx, 'a calmer way to collect proof', W / 2, H / 2 + 88, { size: 26, weight: 500, color: C.muted, align: 'center', alpha: a * 0.9, tracking: 0.2 });
  ctx.restore();
}

function shotBrand(ctx, t, u, dur) {
  drawDarkBg(ctx, t, 0.95);
  const a1 = smooth(seg(u, 0.08, 0.62));
  const s = lerp(0.9, 1, easeOutBack(seg(u, 0.05, 0.85)));
  const a2 = smooth(seg(u, 0.55, 1.05));
  // soft halo
  const halo = ctx.createRadialGradient(W / 2, 462, 0, W / 2, 462, 540);
  halo.addColorStop(0, `rgba(255,120,80,${0.26 * a1})`); halo.addColorStop(1, 'rgba(255,120,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, 462); ctx.scale(s, s); ctx.globalAlpha = a1;
  drawMark(ctx, 0, 0, 136, true);
  ctx.restore();
  drawWordmark(ctx, W / 2, 646, 116, '#FFF8F0', 'center');
  ctx.save(); ctx.globalAlpha = a2;
  text(ctx, 'Testimonials that sell, minus the bloat.', W / 2, 722, { size: 44, weight: 480, family: 'Fraunces', style: 'italic', color: 'rgba(255,246,236,.9)', align: 'center' });
  // hairline
  fillRR(ctx, W / 2 - 36, 770, 72, 3, 1.5, rgba('#FF8A3D', 0.8 * a2));
  text(ctx, 'BETA OPEN  ·  PRO FREE DURING BETA', W / 2, 972, { size: 23, weight: 650, color: 'rgba(255,246,236,.66)', align: 'center', tracking: 3.6 });
  ctx.restore();
}

function makeTitle(kicker, lines, opts = {}) {
  const { sub = null, hlLine = 0, subAt = 0 } = opts;
  return function (ctx, t, u, dur) {
    drawCreamBg(ctx, t);
    const zoom = lerp(0.92, 1.14, easeInOut(seg(u, 0, dur)));
    ctx.save();
    ctx.translate(W / 2, 548); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -548);
    const ka = smooth(seg(u, 0, 0.4));
    text(ctx, kicker.toUpperCase(), W / 2, 386, { size: 27, weight: 700, color: C.muted, align: 'center', tracking: 6.5, alpha: ka });
    const hp = easeInOut(seg(u, 0.42, 1.12));
    const startY = lines.length === 1 ? 572 : 536;
    lines.forEach((parts, i) => {
      const t0 = 0.05 + i * 0.15;
      const a = smooth(seg(u, t0, t0 + 0.45));
      const dy = lerp(28, 0, easeOut(seg(u, t0, t0 + 0.65)));
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, dy);
      drawRichLine(ctx, parts, W / 2, startY + i * 128, { progress: i === hlLine ? hp : 0 });
      ctx.restore();
    });
    if (sub) {
      const sa = smooth(seg(u, subAt, subAt + 0.5));
      const sy = startY + lines.length * 128 + 6;
      text(ctx, sub, W / 2, sy + 56, { size: 30, weight: 500, color: C.muted, align: 'center', alpha: sa });
    }
    ctx.restore();
  };
}

const SHOT_COLLECT_TITLE = makeTitle('01 · Collect', [
  [
    { text: 'Collect ', size: 92, weight: 660, color: C.ink },
    { text: 'real words,', size: 108, weight: 540, family: 'Fraunces', style: 'italic', color: C.ink, hl: true, hlColor: '#FF8A3D' },
  ],
  [{ text: "while they're warm.", size: 92, weight: 640, color: C.ink }],
]);

const SHOT_CURATE_TITLE = makeTitle('02 · Curate', [
  [
    { text: 'Keep the ', size: 92, weight: 660, color: C.ink },
    { text: 'proof', size: 104, weight: 540, family: 'Fraunces', style: 'italic', color: C.ink, hl: true, hlColor: '#FF5A6E' },
  ],
  [{ text: 'that matters.', size: 92, weight: 640, color: C.ink }],
]);

const SHOT_DESIGN_TITLE = makeTitle('03 · Design', [
  [{ text: 'Walls that match', size: 92, weight: 660, color: C.ink }],
  [{ text: 'your brand.', size: 112, weight: 540, family: 'Fraunces', style: 'italic', color: C.ink, hl: true, hlColor: '#FF8A3D' }],
]);

const SHOT_EMBED_TITLE = makeTitle('04 · Embed', [
  [
    { text: 'One ', size: 92, weight: 660, color: C.ink },
    { text: 'snippet.', size: 108, weight: 540, family: 'Fraunces', style: 'italic', color: C.ink, hl: true, hlColor: '#FF5A6E' },
  ],
  [{ text: 'Live on your site.', size: 92, weight: 640, color: C.ink }],
]);

const SHOT_MEASURE_TITLE = makeTitle('05 · Measure', [
  [
    { text: 'Know what ', size: 92, weight: 660, color: C.ink },
    { text: 'moves', size: 108, weight: 540, family: 'Fraunces', style: 'italic', color: C.ink, hl: true, hlColor: '#FF8A3D' },
    { text: ' people.', size: 92, weight: 660, color: C.ink },
  ],
], { sub: 'Clicks, views and conversions. No cookie banner.', subAt: 0.45 });
