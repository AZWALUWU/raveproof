'use strict';

// ---------- 03 · Design (wall editor) ----------
const THEME_TILES = [
  { label: 'Light', bg: '#FFFBF5', ink: '#1B1425' },
  { label: 'Midnight', bg: '#1C142B', ink: '#F7F1FF' },
  { label: 'Editorial', bg: '#F1EADC', ink: '#2A2119' },
  { label: 'Sunset', bg: '#FF8555', ink: '#2A1633' },
];
function drawDesignStation(ctx, t, k, st, active) {
  const x0 = st.cx - 480, y0 = st.cy - 560;
  cardChrome(ctx, st, active);
  const pr = pressAmt(t, HERO.P[2]);
  heading(ctx, x0 + 54, y0 + 182, 'Make it feel like you.', { size: 57 });
  text(ctx, 'Four themes, one accent colour. Zero CSS.', x0 + 56, y0 + 232, { size: 24, weight: 500, color: C.muted });

  const tx = [56, 273, 490, 707], tw = 197, th = 106, ty = 284;
  THEME_TILES.forEach((tile, i) => {
    const selected = i === 0 ? k < 0.5 : (i === 3 ? k >= 0.5 : false);
    const sel = selected ? 1 : 0;
    const pop = i === 3 ? 1 + 0.05 * pr + 0.04 * Math.sin(Math.PI * clamp(k)) : 1;
    ctx.save();
    ctx.translate(x0 + tx[i] + tw / 2, y0 + ty + th / 2); ctx.scale(pop, pop); ctx.translate(-(x0 + tx[i] + tw / 2), -(y0 + ty + th / 2));
    const yy = y0 + ty - 4 * sel;
    ctx.save(); ctx.shadowColor = sel ? 'rgba(255,61,110,.3)' : 'rgba(60,35,18,.1)'; ctx.shadowBlur = sel ? 24 : 12; ctx.shadowOffsetY = sel ? 10 : 5;
    fillRR(ctx, x0 + tx[i], yy, tw, th, 22, tile.bg);
    ctx.restore();
    strokeRR(ctx, x0 + tx[i], yy, tw, th, 22, sel ? '#FF3D6E' : '#E2D3C2', sel ? 3.8 : 1.8);
    text(ctx, 'Aa', x0 + tx[i] + 18, yy + 50, { size: 30, weight: 600, family: 'Fraunces', color: tile.ink, tracking: -0.5 });
    text(ctx, tile.label, x0 + tx[i] + 18, yy + 86, { size: 19, weight: 660, color: tile.ink });
    ctx.restore();
  });

  // live preview frame
  const fx = x0 + 48, fy = y0 + 420, fw = 864, fh = 644;
  ctx.save();
  ctx.shadowColor = 'rgba(40,20,10,.22)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 20;
  fillRR(ctx, fx, fy, fw, fh, 34, '#FFF6EC');
  ctx.restore();
  ctx.save(); rr(ctx, fx, fy, fw, fh, 34); ctx.clip();
  const bg = mix('#FFF6EC', '#FF8555', k);
  const ink = mix('#1B1425', '#2A1633', k);
  const cardBg = mix('#FFFFFF', '#FFF3E4', k);
  const muted = mix('#72677B', '#8B4A3E', k);
  const line = mix('#EFE3D6', '#F3CDB2', k);
  ctx.fillStyle = bg; ctx.fillRect(fx, fy, fw, fh);
  if (k > 0.01) {
    let glow = ctx.createRadialGradient(fx + fw - 80, fy + 30, 0, fx + fw - 80, fy + 30, 520);
    glow.addColorStop(0, rgba('#FFD27A', 0.42 * k)); glow.addColorStop(1, rgba('#FFD27A', 0));
    ctx.fillStyle = glow; ctx.fillRect(fx, fy, fw, fh);
    glow = ctx.createLinearGradient(0, fy + fh - 260, 0, fy + fh);
    glow.addColorStop(0, rgba('#D9502F', 0)); glow.addColorStop(1, rgba('#D9502F', 0.26 * k));
    ctx.fillStyle = glow; ctx.fillRect(fx, fy, fw, fh);
  }
  // header
  fillRR(ctx, fx + 38, fy + 30, 250, 58, 29, 'rgba(255,255,255,.93)');
  drawMark(ctx, fx + 68, fy + 59, 36);
  text(ctx, 'Fern & Field', fx + 94, fy + 67, { size: 23.5, weight: 660, color: ink });
  text(ctx, 'OUR WALL', fx + fw - 40, fy + 66, { size: 17.5, weight: 740, color: ink, align: 'right', tracking: 2.6, alpha: 0.55 });
  // headings
  text(ctx, 'Kind words from', fx + fw / 2, fy + 180, { size: 58, weight: 600, family: 'Fraunces', color: ink, align: 'center', tracking: -1.2 });
  text(ctx, 'our studio table', fx + fw / 2, fy + 246, { size: 60, weight: 500, family: 'Fraunces', style: 'italic', color: ink, align: 'center', tracking: -1.0 });
  // review card
  const cx = fx + 120, cy = fy + 292, cw = 624, ch = 294;
  ctx.save(); ctx.shadowColor = rgba('#3A1C0C', 0.2); ctx.shadowBlur = 34; ctx.shadowOffsetY = 16;
  fillRR(ctx, cx, cy, cw, ch, 28, cardBg);
  ctx.restore();
  strokeRR(ctx, cx, cy, cw, ch, 28, line, 2.5);
  for (let i = 0; i < 5; i++) drawStar(ctx, cx + 42 + i * 32, cy + 46, 12.5, '#E8A526');
  text(ctx, "Honestly the best Saturday we've", cx + 36, cy + 104, { size: 25.5, weight: 520, color: ink });
  text(ctx, "had in ages. We'll be back —", cx + 36, cy + 136, { size: 25.5, weight: 520, color: ink });
  text(ctx, "and we're bringing friends.", cx + 36, cy + 168, { size: 25.5, weight: 520, color: ink });
  circle(ctx, cx + 62, cy + 236, 22, mix('#E9A17E', '#D9775A', k));
  text(ctx, 'SM', cx + 62, cy + 244, { size: 16.5, weight: 760, color: '#fff', align: 'center' });
  text(ctx, 'Sinta Maharani', cx + 96, cy + 232, { size: 21.5, weight: 680, color: ink });
  text(ctx, 'Team offsite', cx + 96, cy + 258, { size: 18.5, weight: 520, color: muted });
  ctx.restore();
  strokeRR(ctx, fx, fy, fw, fh, 34, mix('#E8DACB', '#E9744A', k), 2.5);

  if (k > 0.02 && k < 0.98) {
    const sa = Math.sin(Math.PI * k);
    [[fx + 744, fy + 38, 16], [fx + 802, fy + 92, 11], [fx + 606, fy + 30, 9]].forEach(([sx, sy, r]) => {
      ctx.save(); ctx.globalAlpha = sa; drawStar(ctx, sx, sy, r, '#FFF3D6'); ctx.restore();
    });
  }
}

// ---------- 04 · Embed ----------
function codeParts(ctx, parts, x, y, size) {
  let cx = x;
  for (const [s, col] of parts) cx += text(ctx, s, cx, y, { size, weight: 560, color: col });
  return cx - x;
}
function drawEmbedStation(ctx, t, k, st, active) {
  const x0 = st.cx - 480, y0 = st.cy - 560;
  cardChrome(ctx, st, active);
  const pr = pressAmt(t, HERO.P[3]);
  heading(ctx, x0 + 54, y0 + 180, 'Paste one line.');
  text(ctx, 'Live anywhere.', x0 + 54, y0 + 250, { size: 62, weight: 500, family: 'Fraunces', style: 'italic', color: '#DE4560', tracking: -0.8 });
  text(ctx, 'No iframes. Shadow DOM keeps your styles to yourself.', x0 + 56, y0 + 296, { size: 23.5, weight: 500, color: C.muted });

  // code box
  const bx = x0 + 48, by = y0 + 326, bw = 864, bh = 258;
  const bgGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  bgGrad.addColorStop(0, '#241A35'); bgGrad.addColorStop(1, '#191122');
  ctx.save(); ctx.shadowColor = 'rgba(20,10,30,.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  fillRR(ctx, bx, by, bw, bh, 30, bgGrad);
  ctx.restore();
  circle(ctx, bx + 38, by + 32, 7, '#FF6B5E'); circle(ctx, bx + 62, by + 32, 7, '#F6BF62'); circle(ctx, bx + 86, by + 32, 7, '#5FC292');
  codeParts(ctx, [['<div ', '#FF9B7A'], ['data-raveproof', '#FFD27A'], ['="fern-and-field"', '#9FE0BE'], ['></div>', '#FF9B7A']], bx + 36, by + 96, 21.5);
  codeParts(ctx, [['<script src="', '#FF9B7A'], ['https://raveproof.app-test2.workers.dev/embed.js', '#9FE0BE']], bx + 36, by + 138, 19.5);
  codeParts(ctx, [['" async></script>', '#FF9B7A']], bx + 36, by + 174, 19.5);

  // copy button
  const cbx = x0 + 792, cby = y0 + 382, cbs = 84;
  ctx.save();
  ctx.translate(cbx + cbs / 2, cby + cbs / 2); ctx.scale(1 - 0.07 * pr, 1 - 0.07 * pr); ctx.translate(-(cbx + cbs / 2), -(cby + cbs / 2));
  ctx.save(); ctx.shadowColor = rgba(mix('#FF4D73', '#3F6B5A', k), 0.55); ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
  const cg = ctx.createLinearGradient(cbx, cby, cbx + cbs, cby + cbs);
  cg.addColorStop(0, mix('#FF4D73', '#3F6B5A', k)); cg.addColorStop(1, mix('#FF8A3D', '#4C8770', k));
  fillRR(ctx, cbx, cby, cbs, cbs, 24, cg);
  ctx.restore();
  strokeRR(ctx, cbx, cby, cbs, cbs, 24, 'rgba(255,255,255,.35)', 2);
  if (k < 0.5) {
    strokeRR(ctx, cbx + 22, cby + 20, 22, 28, 6, '#FFFFFF', 3);
    strokeRR(ctx, cbx + 36, cby + 34, 22, 28, 6, '#FFFFFF', 3);
  } else {
    check(ctx, cbx + 42, cby + 42, 16, '#FFFFFF');
  }
  ctx.restore();

  if (k > 0.01) {
    const kc = easeOutBack(clamp(k)), cw = 156, ch = 48, ccx = x0 + 834, ccy = y0 + 536;
    ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate(ccx, ccy); ctx.scale(0.72 + 0.28 * kc, 0.72 + 0.28 * kc); ctx.translate(-ccx, -ccy);
    fillRR(ctx, ccx - cw / 2, ccy - ch / 2, cw, ch, 24, '#E7F2EC');
    check(ctx, ccx - cw / 2 + 26, ccy, 8, C.sage);
    text(ctx, 'Copied', ccx - cw / 2 + 44, ccy + 8, { size: 22, weight: 680, color: '#2F5949' });
    ctx.restore();
  }

  // storefront preview
  const px = x0 + 48, py = y0 + 612, pw = 864, ph = 452;
  fillRR(ctx, px, py, pw, ph, 30, '#F6EFE7'); strokeRR(ctx, px, py, pw, ph, 30, '#E8DACB', 2);
  ctx.save(); rr(ctx, px, py, pw, ph, 30); ctx.clip();
  circle(ctx, px + 34, py + 30, 6, '#D9C9B8'); circle(ctx, px + 54, py + 30, 6, '#D9C9B8'); circle(ctx, px + 74, py + 30, 6, '#D9C9B8');
  fillRR(ctx, px + 270, py + 14, 324, 32, 16, '#FFFDF9'); strokeRR(ctx, px + 270, py + 14, 324, 32, 16, '#E6D8C9', 1.5);
  text(ctx, 'fernandfield.example', px + 432, py + 36, { size: 17.5, weight: 560, color: C.muted, align: 'center' });
  ctx.fillStyle = '#E4D6C6'; ctx.fillRect(px, py + 60, pw, 2);

  // placeholder (before copy)
  const phA = 1 - smooth(seg(k, 0, 0.28));
  if (phA > 0) {
    ctx.save(); ctx.globalAlpha = phA; ctx.setLineDash([12, 10]);
    strokeRR(ctx, px + 48, py + 78, pw - 96, 348, 28, '#D6C5B2', 2.6); ctx.setLineDash([]);
    text(ctx, 'Your widget renders here', px + pw / 2, py + 262, { size: 24, weight: 560, color: C.muted, align: 'center' });
    ctx.restore();
  }
  // live widget
  if (k > 0.02) {
    const wa = smooth(seg(k, 0.1, 0.55));
    const wx = px + 48, wy = py + 78 + lerp(22, 0, easeOut(seg(k, 0.1, 0.6))), ww = pw - 96, wh = 348;
    ctx.save(); ctx.globalAlpha = wa;
    ctx.shadowColor = 'rgba(60,35,18,.14)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    fillRR(ctx, wx, wy, ww, wh, 28, '#FFFFFF');
    ctx.shadowColor = 'transparent';
    strokeRR(ctx, wx, wy, ww, wh, 28, '#EFE3D6', 2);
    for (let i = 0; i < 5; i++) drawStar(ctx, wx + 44 + i * 28, wy + 46, 11.5, '#E8A526');
    const lw = measure(ctx, 'LIVE', { size: 16.5, weight: 740, tracking: 2.4 });
    text(ctx, 'LIVE', wx + ww - 38, wy + 52, { size: 16.5, weight: 740, color: C.sage, align: 'right', tracking: 2.4 });
    circle(ctx, wx + ww - 38 - lw - 14, wy + 46, 5, C.sage);
    text(ctx, 'Our wedding favours started as a', wx + 40, wy + 114, { size: 30, weight: 540, family: 'Fraunces', color: C.ink, tracking: -0.4 });
    text(ctx, 'Saturday workshop — guests noticed.', wx + 40, wy + 152, { size: 30, weight: 540, family: 'Fraunces', color: C.ink, tracking: -0.4 });
    circle(ctx, wx + 64, wy + 236, 23, '#D9775A');
    text(ctx, 'AK', wx + 64, wy + 244, { size: 17, weight: 760, color: '#fff', align: 'center' });
    text(ctx, 'Anindya Kirana', wx + 100, wy + 232, { size: 22, weight: 680, color: C.ink });
    text(ctx, 'Bride-to-be', wx + 100, wy + 260, { size: 19, weight: 520, color: C.muted });
    const ctw = 194, ctx0 = wx + ww - ctw - 32, cty0 = wy + 208;
    fillRR(ctx, ctx0, cty0, ctw, 56, 28, '#1B1425');
    text(ctx, 'Book a class', ctx0 + 66, cty0 + 37, { size: 20.5, weight: 660, color: '#fff', align: 'center' });
    arrow(ctx, ctx0 + ctw - 32, cty0 + 28, 18, '#fff');
    ctx.restore();
  }
  ctx.restore();
  strokeRR(ctx, px, py, pw, ph, 30, '#E8DACB', 2);
}

// ---------- 05 · Measure (analytics) ----------
const AN_TILES = [
  { label: 'Wall views', val: 1284, delta: 'last 30 days', dot: '#FF5A6E' },
  { label: 'Widget loads', val: 642, delta: '50% of views', dot: '#FF8A3D' },
  { label: 'CTA clicks', val: 96, delta: '15% of loads', dot: '#6C4AB6' },
];
const AN_BARS = [0.30, 0.42, 0.36, 0.50, 0.44, 0.58, 0.52, 0.66, 0.60, 0.78, 0.70, 0.90, 0.82, 1.0];
const AN_LINE = [0.38, 0.52, 0.45, 0.62, 0.55, 0.70, 0.63, 0.78, 0.71, 0.88, 0.80, 0.95, 0.90, 1.0];

function drawAnalyticsStation(ctx, t, k, st, active) {
  const x0 = st.cx - 480, y0 = st.cy - 560;
  cardChrome(ctx, st, active);
  heading(ctx, x0 + 54, y0 + 182, "Know what's working.", { size: 57 });
  text(ctx, 'Cookieless, aggregate-only. No cookies, no banner.', x0 + 56, y0 + 232, { size: 24, weight: 500, color: C.muted });

  const cnt = easeOut(clamp(k));
  const tx = [48, 346, 644], tw = 268, th = 198, ty = 292;
  AN_TILES.forEach((tile, i) => {
    const hi = i === 2 ? k : 0;
    ctx.save();
    if (hi > 0.01) { ctx.translate(x0 + tx[i] + tw / 2, y0 + ty + th / 2); ctx.scale(1 + 0.03 * hi, 1 + 0.03 * hi); ctx.translate(-(x0 + tx[i] + tw / 2), -(y0 + ty + th / 2)); }
    ctx.save(); ctx.shadowColor = hi > 0.05 ? rgba('#FF6A4A', 0.26 * hi) : 'rgba(60,35,18,.08)'; ctx.shadowBlur = hi > 0.05 ? 32 : 16; ctx.shadowOffsetY = 10;
    fillRR(ctx, x0 + tx[i], y0 + ty, tw, th, 28, mix('#FFFFFF', '#FFF2EA', hi));
    ctx.restore();
    strokeRR(ctx, x0 + tx[i], y0 + ty, tw, th, 28, mix('#EFE3D6', '#FF6A5A', hi), 2 + 1.2 * hi);
    circle(ctx, x0 + tx[i] + 30, y0 + ty + 42, 5.5, tile.dot);
    text(ctx, tile.label, x0 + tx[i] + 46, y0 + ty + 49, { size: 20.5, weight: 600, color: C.muted });
    text(ctx, Math.round(tile.val * cnt).toLocaleString('en-US'), x0 + tx[i] + 24, y0 + ty + 132, { size: 58, weight: 760, color: C.ink, tracking: -2 });
    text(ctx, tile.delta, x0 + tx[i] + 24, y0 + ty + 170, { size: 18.5, weight: 540, color: C.muted });
    if (i === 2 && hi > 0.01) {
      ctx.save(); ctx.globalAlpha = clamp(hi * 1.3);
      fillRR(ctx, x0 + tx[i] + tw - 86, y0 + ty + 26, 64, 34, 17, '#E7F2EC');
      text(ctx, '+18%', x0 + tx[i] + tw - 54, y0 + ty + 49, { size: 18, weight: 720, color: '#2F5949', align: 'center' });
      ctx.restore();
    }
    ctx.restore();
  });

  // chart panel
  const px = x0 + 48, py = y0 + 520, pw = 864, ph = 548;
  ctx.save(); ctx.shadowColor = 'rgba(60,35,18,.08)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  fillRR(ctx, px, py, pw, ph, 30, '#FFFFFF');
  ctx.restore();
  strokeRR(ctx, px, py, pw, ph, 30, '#EFE3D6', 2);
  text(ctx, 'Wall views', px + 38, py + 56, { size: 25, weight: 690, color: C.ink });
  text(ctx, 'Last 30 days', px + pw - 38, py + 56, { size: 18.5, weight: 540, color: C.muted, align: 'right' });

  const plotX = px + 48, plotW = pw - 96, yBot = py + 464, maxH = 286, n = 14, step = plotW / n, barW = 32;
  const bump = 1 + 0.10 * pulse(t, 9.10, 9.34, 0.06, 0.22);
  const barGrad = ctx.createLinearGradient(0, yBot - maxH, 0, yBot);
  barGrad.addColorStop(0, '#FF6A5C'); barGrad.addColorStop(1, '#FFA64D');
  for (let i = 0; i < n; i++) {
    const gk = easeOut(clamp((k - i * 0.025) / 0.6));
    const bh = AN_BARS[i] * maxH * gk * bump;
    if (bh > 2) fillRR(ctx, plotX + i * step + (step - barW) / 2, yBot - bh, barW, bh, 9, barGrad);
  }
  // trend line
  const lk = easeOut(clamp((k - 0.08) / 0.7));
  if (lk > 0.01) {
    ctx.save(); ctx.strokeStyle = '#2A1633'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalAlpha = clamp(lk * 1.4);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const lx = plotX + i * step + step / 2, ly = yBot - AN_LINE[i] * maxH * 0.9 * lk * bump;
      if (i === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
    }
    ctx.stroke();
    for (let i = 0; i < n; i++) {
      const lx = plotX + i * step + step / 2, ly = yBot - AN_LINE[i] * maxH * 0.9 * lk * bump;
      circle(ctx, lx, ly, 6.5, '#FFFFFF');
      ctx.strokeStyle = '#2A1633'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(lx, ly, 6.5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = '#E9DDD0'; ctx.fillRect(plotX, yBot + 2, plotW, 1.6);
  ['Nov 24', 'Nov 30', 'Dec 6', 'Dec 12', 'Dec 18', 'Dec 23'].forEach((lab, j) => {
    const idx = [0, 2, 5, 8, 11, 13][j];
    const lx = plotX + idx * step + step / 2;
    text(ctx, lab, lx, py + 500, { size: 17.5, weight: 540, color: C.muted, align: j === 0 ? 'left' : (j === 5 ? 'right' : 'center') });
  });
}
