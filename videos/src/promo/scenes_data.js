'use strict';

// deterministic 30-day bars whose views add up to the 1,284 shown in the stat card
const AN_VIEWS = (() => {
  const raw = [];
  for (let i = 0; i < 30; i++) raw.push(clamp(0.24 + 0.42 * ((Math.sin(i * 1.31 + 0.4) + 1) / 2) + 0.26 * (i / 29) + 0.05 * Math.sin(i * 0.55), 0.14, 1));
  const total = raw.reduce((a, b) => a + b, 0);
  const views = raw.map(v => Math.round(v / total * 1284));
  // fix rounding drift on the biggest day so the total is exact
  let maxI = 0; views.forEach((v, i) => { if (v > views[maxI]) maxI = i; });
  const sum = views.reduce((a, b) => a + b, 0);
  views[maxI] += 1284 - sum;
  return views;
})();
const AN_MAX = Math.max(...AN_VIEWS);
const AN_LINE = Array.from({ length: 30 }, (_, i) => clamp(0.18 + 0.32 * ((Math.sin(i * 0.83 + 1.8) + 1) / 2) + 0.16 * (i / 29), 0.1, 1));

function shotAnalytics(ctx, t, u, dur) {
  drawCreamBg(ctx, t);
  const s = lerp(0.9, 1, easeOut(seg(u, 0, 0.52))) + 0.018 * easeInOut(seg(u, 0.6, 5.8));
  const wx = 220, wy = 140, ww = 1480, wh = 830, sw = 290;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
  shadowed(ctx, 'rgba(74,42,20,.2)', 60, 28, () => fillRR(ctx, wx, wy, ww, wh, 30, '#1F142A'));
  ctx.save(); rr(ctx, wx, wy, ww, wh, 30); ctx.clip();
  drawSidebar(ctx, wx, wy, sw, wh, 'Analytics');
  ctx.fillStyle = '#FFFCF8'; ctx.fillRect(wx + sw, wy, ww - sw, wh);
  ctx.restore();
  strokeRR(ctx, wx, wy, ww, wh, 30, '#E8DACB', 2);

  const px = wx + sw + 42, top = wy, cw = ww - sw - 84;
  text(ctx, 'Analytics', px, top + 68, { size: 42, weight: 730, color: C.ink, tracking: -1.2 });
  text(ctx, 'Last 30 days · cookieless, aggregate only', px + 2, top + 104, { size: 22.5, weight: 500, color: C.muted });
  // range pills
  const ranges = [{ l: '7 days', w: 86 }, { l: '30 days', w: 100, active: true }, { l: '90 days', w: 86 }];
  let rx = px + cw - (86 + 10 + 100 + 10 + 86);
  for (const r of ranges) {
    fillRR(ctx, rx, top + 42, r.w, 40, 20, r.active ? C.ink : '#F3ECE4');
    text(ctx, r.l, rx + r.w / 2, top + 68, { size: 18.5, weight: 640, color: r.active ? '#fff' : C.muted, align: 'center' });
    rx += r.w + 10;
  }

  // stat cards
  const k = easeOut(seg(u, 0.35, 2.2));
  const stats = [
    { label: 'Wall views', value: Math.round(1284 * k).toLocaleString('en-US'), delta: '+18% vs previous 30 days', color: C.coral },
    { label: 'Widget loads', value: Math.round(642 * k).toLocaleString('en-US'), delta: '50% of wall views', color: '#FF8A3D' },
    { label: 'CTA clicks', value: Math.round(96 * k).toLocaleString('en-US'), delta: '15% of widget loads', color: '#6C4AB6' },
    { label: 'Form conversion', value: (7.5 * k).toFixed(1) + '%', delta: '96 submits from 1,284 views', color: C.sage },
  ];
  const cardW = (cw - 60) / 4, cardY = top + 134, cardH = 142;
  stats.forEach((st, i) => {
    const x = px + i * (cardW + 20);
    fillRR(ctx, x, cardY, cardW, cardH, 22, '#FFFFFF');
    strokeRR(ctx, x, cardY, cardW, cardH, 22, '#EFE4D9', 1.7);
    circle(ctx, x + 25, cardY + 35, 5.5, st.color);
    text(ctx, st.label, x + 38, cardY + 42, { size: 19.5, weight: 600, color: C.muted });
    text(ctx, st.value, x + 24, cardY + 100, { size: 45, weight: 760, color: C.ink, tracking: -1.6 });
    text(ctx, st.delta, x + 24, cardY + 127, { size: 16.5, weight: 540, color: C.muted });
  });

  // chart card
  const x = px, y = top + 302, w = cw, h = 470;
  fillRR(ctx, x, y, w, h, 26, '#FFFFFF');
  strokeRR(ctx, x, y, w, h, 26, '#EFE4D9', 1.7);
  text(ctx, 'Wall views & widget loads', x + 28, y + 44, { size: 23.5, weight: 690, color: C.ink });
  // legend right aligned
  let lx = x + w - 28;
  const leg2 = 'Widget loads', leg1 = 'Wall views';
  const l2w = measure(ctx, leg2, { size: 17.5, weight: 560 });
  text(ctx, leg2, lx, y + 43, { size: 17.5, weight: 560, color: C.muted, align: 'right' });
  circle(ctx, lx - l2w - 14, y + 37, 5.5, '#6C4AB6');
  lx = lx - l2w - 36;
  const l1w = measure(ctx, leg1, { size: 17.5, weight: 560 });
  text(ctx, leg1, lx, y + 43, { size: 17.5, weight: 560, color: C.muted, align: 'right' });
  circle(ctx, lx - l1w - 14, y + 37, 5.5, C.coral);

  const plotX0 = x + 86, plotX1 = x + w - 30, yTop = y + 92, yBot = y + 392, maxH = yBot - yTop;
  // grid
  for (let g = 0; g <= 3; g++) {
    const gy = yBot - (g / 3) * maxH;
    ctx.strokeStyle = g === 0 ? '#DED2C4' : '#F0E7DC'; ctx.lineWidth = g === 0 ? 1.8 : 1.4;
    ctx.beginPath(); ctx.moveTo(plotX0, gy); ctx.lineTo(plotX1, gy); ctx.stroke();
    text(ctx, String(g * 30), plotX0 - 14, gy + 6, { size: 16, weight: 540, color: C.muted, align: 'right' });
  }
  const step = (plotX1 - plotX0) / 30, barW = 18;
  const grad = ctx.createLinearGradient(plotX0, 0, plotX1, 0);
  grad.addColorStop(0, '#FF5A6E'); grad.addColorStop(1, '#FF9B5A');
  const hoverI = 24;
  let hoverBarTop = yBot;
  for (let i = 0; i < 30; i++) {
    const g = easeOut(seg(u, 0.55 + i * 0.04, 0.55 + i * 0.04 + 0.65));
    const bh = (AN_VIEWS[i] / AN_MAX) * maxH * g;
    const bx = plotX0 + i * step + (step - barW) / 2;
    if (bh > 1) {
      ctx.save(); ctx.globalAlpha = i === hoverI ? 0.98 : 0.86;
      fillRR(ctx, bx, yBot - bh, barW, bh, 6, grad);
      ctx.restore();
    }
    if (i === hoverI) hoverBarTop = yBot - (AN_VIEWS[i] / AN_MAX) * maxH;
  }
  // line series progressively drawn
  const prog = clamp((u - 0.8) / 2.0) * 29;
  const pt = i => ({ x: plotX0 + i * step + step / 2, y: yBot - AN_LINE[i] * maxH * 0.92 });
  ctx.save(); ctx.strokeStyle = '#5B3A8C'; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= Math.floor(prog); i++) { const p = pt(i); if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }
  const i0 = Math.floor(prog), fr = prog - i0;
  if (i0 < 29 && fr > 0) { const a = pt(i0), b = pt(i0 + 1); ctx.lineTo(lerp(a.x, b.x, fr), lerp(a.y, b.y, fr)); }
  ctx.stroke();
  for (let i = 0; i <= Math.min(29, Math.floor(prog)); i++) {
    const p = pt(i);
    const em = i === 0 ? 1 : smooth(seg(prog, i - 0.2, i + 0.2));
    if (em <= 0) continue;
    ctx.save(); ctx.globalAlpha = em;
    circle(ctx, p.x, p.y, 6.5, '#FFFFFF'); ctx.strokeStyle = '#5B3A8C'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, 6.5, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // x labels
  [['Nov 24', 0], ['Dec 1', 7], ['Dec 8', 14], ['Dec 15', 21], ['Dec 23', 29]].forEach(([lab, idx]) => {
    const lxp = plotX0 + idx * step + step / 2, align = idx === 0 ? 'left' : (idx === 29 ? 'right' : 'center');
    text(ctx, lab, lxp, y + 430, { size: 16, weight: 540, color: C.muted, align: idx === 0 ? 'left' : (idx === 29 ? 'right' : 'center') });
  });

  // hover tooltip + highlight
  const barX24 = plotX0 + hoverI * step + step / 2;
  const hoverA = smooth(seg(u, 3.0, 3.3));
  if (hoverA > 0) {
    ctx.save(); ctx.globalAlpha = hoverA * 0.9;
    strokeRR(ctx, barX24 - barW / 2 - 4, hoverBarTop - 4, barW + 8, yBot - hoverBarTop + 8, 9, C.ink, 2);
    ctx.restore();
    const tw = 184, th = 62;
    const txp = Math.max(x + 12, Math.min(x + w - tw - 12, barX24 - tw / 2));
    const typ = hoverBarTop - 84 - (1 - easeOut(seg(u, 3.0, 3.35))) * 10;
    ctx.save(); ctx.globalAlpha = hoverA;
    shadowed(ctx, 'rgba(30,15,35,.22)', 22, 8, () => fillRR(ctx, txp, typ, tw, th, 15, C.ink));
    text(ctx, 'Dec 18', txp + 18, typ + 24, { size: 15.5, weight: 560, color: 'rgba(255,246,238,.66)' });
    text(ctx, `${AN_VIEWS[hoverI].toLocaleString('en-US')} wall views`, txp + 18, typ + 49, { size: 19.5, weight: 650, color: '#fff' });
    ctx.restore();
  }
  // cursor into bar 24
  const targetX = barX24, targetY = hoverBarTop + 22;
  const cur = cursorAt([[0, 1550, 900], [2.25, 1550, 900], [2.98, targetX, targetY], [6.4, targetX, targetY]], u);
  drawCursor(ctx, cur.x, cur.y, 0, 1.4);
  ctx.restore();
}

const CLOSER_WORDS = ['coaches', 'course creators', 'studios', 'agencies', 'indie founders', 'local services'];

function shotCloser(ctx, t, u, dur) {
  drawDarkBg(ctx, t, 1.08);
  const showA = 1 - smooth(seg(u, 4.45, 4.85));
  const cycle = 0.72, idx = Math.min(CLOSER_WORDS.length - 1, Math.floor(u / cycle));
  const k = (u - idx * cycle) / cycle;
  const word = CLOSER_WORDS[idx];
  // sentence phase
  if (showA > 0) {
    ctx.save(); ctx.globalAlpha = showA;
    text(ctx, "WHO IT'S FOR", W / 2, 424, { size: 25, weight: 680, color: 'rgba(255,246,236,.62)', align: 'center', tracking: 6 });
    const sizeA = 78, sizeB = 102;
    const wa = measure(ctx, 'Built for ', { size: sizeA, weight: 520 });
    const wb = measure(ctx, word, { size: sizeB, weight: 540, family: 'Fraunces', style: 'italic' });
    const gap = 24, total = wa + gap + wb, x0 = W / 2 - total / 2;
    text(ctx, 'Built for', x0, 588, { size: sizeA, weight: 520, color: '#FFF6EC', tracking: -1.5 });
    const wx = x0 + wa + gap;
    const inA = smooth(seg(k, 0, 0.2)) * (1 - smooth(seg(k, 0.82, 1)));
    const dy = lerp(26, 0, easeOut(seg(k, 0, 0.3))) - lerp(0, 18, smooth(seg(k, 0.82, 1)));
    ctx.save(); ctx.globalAlpha = showA * inA;
    fillRR(ctx, wx - 18, 510 + lerp(18, 0, easeOut(seg(k, 0, 0.3))), wb + 36, 112, 26, 'rgba(255,138,61,.26)');
    strokeRR(ctx, wx - 18, 510 + lerp(18, 0, easeOut(seg(k, 0, 0.3))), wb + 36, 112, 26, 'rgba(255,160,90,.55)', 2);
    text(ctx, word, wx, 588 + dy, { size: sizeB, weight: 540, family: 'Fraunces', style: 'italic', color: '#FFE8D4', tracking: -1.5 });
    ctx.restore();
    text(ctx, 'Real words from real people, for any small team that earns them.', W / 2, 704, { size: 34, weight: 500, color: 'rgba(255,246,236,.82)', align: 'center' });
    // progress dots
    const dotW = 10, gapD = 12, activeW = 28;
    const totalD = CLOSER_WORDS.length * dotW + (activeW - dotW) + (CLOSER_WORDS.length - 1) * gapD;
    let ddx = W / 2 - totalD / 2;
    for (let i = 0; i < CLOSER_WORDS.length; i++) {
      const wD = i === idx ? activeW : dotW;
      fillRR(ctx, ddx, 774, wD, 8, 4, i === idx ? '#FF9B62' : 'rgba(255,246,236,.28)');
      ddx += wD + gapD;
    }
    ctx.restore();
  }
  // tagline phase
  const tagA = smooth(seg(u, 4.6, 5.0));
  if (tagA > 0) {
    ctx.save(); ctx.globalAlpha = tagA;
    const rise = lerp(24, 0, easeOut(seg(u, 4.6, 5.2)));
    text(ctx, 'RAVEPROOF', W / 2, 404, { size: 25, weight: 700, color: 'rgba(255,246,236,.62)', align: 'center', tracking: 7 });
    text(ctx, 'Testimonials that sell,', W / 2, 540 + rise, { size: 88, weight: 640, color: '#FFF6EC', align: 'center', tracking: -2.6 });
    // highlight behind second line
    const w2 = measure(ctx, 'minus the bloat.', { size: 106, weight: 540, family: 'Fraunces', style: 'italic' });
    const hp = easeInOut(seg(u, 4.95, 5.55));
    fillRR(ctx, W / 2 - w2 / 2 - 24, 628 + rise, (w2 + 48) * hp, 110, 26, 'rgba(255,138,61,.24)');
    text(ctx, 'minus the bloat.', W / 2, 700 + rise, { size: 106, weight: 540, family: 'Fraunces', style: 'italic', color: '#FFE8D4', align: 'center', tracking: -1.5 });
    text(ctx, 'Collect. Curate. Design. Embed. Measure.', W / 2, 818, { size: 30, weight: 520, color: 'rgba(255,246,236,.72)', align: 'center', tracking: 0.4 });
    ctx.restore();
  }
}

function shotEnd(ctx, t, u, dur) {
  drawDarkBg(ctx, t, 1.0);
  const inMark = easeOutBack(seg(u, 0.05, 0.9));
  const a1 = smooth(seg(u, 0.1, 0.65));
  const a2 = smooth(seg(u, 0.5, 0.95));
  const a3 = smooth(seg(u, 0.85, 1.3));
  const a4 = smooth(seg(u, 1.05, 1.5));
  const halo = ctx.createRadialGradient(W / 2, 424, 0, W / 2, 424, 460);
  halo.addColorStop(0, `rgba(255,120,80,${0.24 * a1})`); halo.addColorStop(1, 'rgba(255,120,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, 428); ctx.scale(lerp(0.72, 1, inMark), lerp(0.72, 1, inMark)); ctx.globalAlpha = clamp(a1 * 1.4); ctx.translate(-W / 2, -428);
  drawMark(ctx, W / 2, 428, 126, true);
  ctx.restore();
  drawWordmark(ctx, W / 2, 612, 118, '#FFF8F0', 'center');
  text(ctx, 'Testimonials that sell, minus the bloat.', W / 2, 680, { size: 43, weight: 480, family: 'Fraunces', style: 'italic', color: 'rgba(255,246,236,.9)', align: 'center', alpha: a2 });
  // URL pill
  ctx.save(); ctx.globalAlpha = a3;
  const py = 730 + (1 - easeOut(seg(u, 0.85, 1.3))) * 14;
  fillRR(ctx, W / 2 - 286, py, 572, 64, 32, 'rgba(255,255,255,.12)');
  strokeRR(ctx, W / 2 - 286, py, 572, 64, 32, 'rgba(255,255,255,.24)', 1.8);
  circle(ctx, W / 2 - 246, py + 32, 7, '#FF8A6B');
  text(ctx, 'raveproof.app-test2.workers.dev', W / 2 + 8, py + 41, { size: 28, weight: 600, color: '#FFF8F0', align: 'center', tracking: 0.1 });
  ctx.restore();
  text(ctx, 'Free to start  ·  Pro $19  ·  Agency $49', W / 2, 852, { size: 28, weight: 560, color: 'rgba(255,246,236,.88)', align: 'center', alpha: a3, tracking: 0.2 });
  text(ctx, "Billing isn't open yet — Raveproof Pro is free during the beta.", W / 2, 896, { size: 22, weight: 500, color: 'rgba(255,246,236,.64)', align: 'center', alpha: a4 });
  text(ctx, 'Honest proof only. Demo brands are fictional.', W / 2, 982, { size: 19, weight: 500, color: 'rgba(255,246,236,.44)', align: 'center', alpha: a4, tracking: 0.4 });
}

const SHOTS = [
  { start: 0, draw: shotOpen },
  { start: 1.55, draw: shotBrand },
  { start: 5.3, draw: SHOT_COLLECT_TITLE },
  { start: 7.35, draw: shotForm },
  { start: 13.7, draw: SHOT_CURATE_TITLE },
  { start: 15.6, draw: shotInbox },
  { start: 22.25, draw: SHOT_DESIGN_TITLE },
  { start: 24.15, draw: shotEditor },
  { start: 30.45, draw: SHOT_EMBED_TITLE },
  { start: 32.25, draw: shotEmbed },
  { start: 38.65, draw: SHOT_MEASURE_TITLE },
  { start: 40.45, draw: shotAnalytics },
  { start: 46.8, draw: shotCloser },
  { start: 53.85, draw: shotEnd },
];
