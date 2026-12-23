'use strict';

const eioSine = u => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
const _dotCache = new WeakMap();
function prodDots(c) {
  let p = _dotCache.get(c);
  if (!p) {
    const cv = document.createElement('canvas'); cv.width = 54; cv.height = 54;
    const g = cv.getContext('2d'); g.fillStyle = 'rgba(255,246,236,.085)';
    g.beginPath(); g.arc(27, 27, 2.2, 0, Math.PI * 2); g.fill();
    p = c.createPattern(cv, 'repeat'); _dotCache.set(c, p);
  }
  return p;
}
function glowBlob(c, x, y, r, col, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------- real-capture shots: slow camera push/pan over a 2880x1620 screenshot ----------
function drawProductCapture(c, s, u) {
  const img = IMG[s.img];
  const k = eioSine(clamp(u / PRODUCT.SHOT));
  const z = lerp(s.from.z, s.to.z, k);
  const cx = clamp(lerp(s.from.x, s.to.x, k), 0.5 / z, 1 - 0.5 / z);
  const cy = clamp(lerp(s.from.y, s.to.y, k), 0.3835 / z, 1 - 0.3835 / z);
  const sc = z / 1.5; // 1920 / 2880
  const dx = -(cx * img.naturalWidth - 960 / sc) * sc;
  const dy = -(cy * img.naturalHeight - (PRODUCT.BAR / 2) / sc) * sc;
  c.save();
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.fillStyle = '#130E1A'; c.fillRect(0, 0, W, H);
  c.drawImage(img, dx, dy, img.naturalWidth * sc, img.naturalHeight * sc);
  c.restore();
}

// ---------- shot 8: two real mobile captures on a plum stage ----------
function drawDuoVisual(c, u, t) {
  c.save();
  const g = c.createLinearGradient(0, 0, W, PRODUCT.BAR);
  g.addColorStop(0, '#181021'); g.addColorStop(0.55, '#130E1A'); g.addColorStop(1, '#1D101F');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  glowBlob(c, 1520 + Math.sin(t * 0.5) * 30, 150, 800, '#FF5A4A', 0.24);
  glowBlob(c, 360 + Math.cos(t * 0.4) * 30, 700, 780, '#7C4DFF', 0.2);
  glowBlob(c, 960, 430, 560, '#FF3D6E', 0.1);
  c.fillStyle = prodDots(c); c.fillRect(0, 0, W, H);
  c.save();
  c.strokeStyle = 'rgba(255,246,236,.055)'; c.lineWidth = 2;
  c.beginPath(); c.arc(960, 426, 470, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(960, 426, 610, 0, Math.PI * 2); c.stroke();
  c.restore();

  const wing = (x, align, slide, kicker, title, sub) => {
    const k = smooth(seg(u, 0.16, 0.62)); if (k <= 0.002) return;
    const ox = slide * 26 * (1 - easeOut(k));
    c.save(); c.globalAlpha *= k;
    text(c, kicker, x + ox, 344, { size: 18.5, weight: 730, color: '#FF8A6B', align, tracking: 2.6 });
    title.forEach((ln, i) => text(c, ln, x + ox, 400 + i * 51, { size: 46, weight: 600, family: 'Fraunces', color: '#FFF6EC', align, tracking: -0.7 }));
    sub.forEach((ln, i) => text(c, ln, x + ox, 496 + i * 31, { size: 23, weight: 500, color: 'rgba(255,246,236,.62)', align }));
    c.restore();
  };
  wing(392, 'right', -1, 'PUBLIC WALL', ['Kind words,', 'thumb-sized.'], ['Light theme, one tidy', 'column.']);
  wing(1516, 'left', 1, 'TESTIMONIAL FORM', ['Five stars,', 'then their words.'], ['No account needed', 'to submit.']);

  const lk = smooth(seg(u, 0.2, 0.66));
  if (lk > 0.002) {
    c.save(); c.globalAlpha *= lk; c.strokeStyle = 'rgba(255,138,107,.75)'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(406, 424); c.lineTo(421, 424); c.stroke();
    c.beginPath(); c.moveTo(1478, 424); c.lineTo(1494, 424); c.stroke();
    c.restore();
  }

  const innerH = 742, innerW = innerH * 780 / 1688, pad = 12;
  const fw = innerW + pad * 2, fh = innerH + pad * 2;
  const sc = lerp(0.985, 1.015, eioSine(clamp(u / PRODUCT.SHOT)));
  const drawPhone = (cx, cy, rot, img) => {
    c.save();
    c.translate(cx + Math.sin(t * 1.15 + cx * 0.01) * 2.5, cy + Math.sin(t * 0.9 + cx * 0.013) * 3.2);
    c.rotate(rot); c.scale(sc, sc);
    c.save(); c.shadowColor = 'rgba(0,0,0,.62)'; c.shadowBlur = 70; c.shadowOffsetY = 32;
    fillRR(c, -fw / 2, -fh / 2, fw, fh, 50, '#221A2C'); c.restore();
    fillRR(c, -fw / 2 - 4, -fh * 0.22, 7, 74, 3.5, '#3A2F48');
    fillRR(c, fw / 2 - 3, -fh * 0.1, 7, 104, 3.5, '#3A2F48');
    strokeRR(c, -fw / 2, -fh / 2, fw, fh, 50, 'rgba(255,255,255,.2)', 2.5);
    c.save(); rr(c, -innerW / 2, -innerH / 2, innerW, innerH, 39); c.clip();
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(img, -innerW / 2, -innerH / 2, innerW, innerH);
    c.restore();
    fillRR(c, -52, -fh / 2 + 15, 104, 25, 12.5, '#160F20');
    c.restore();
  };
  drawPhone(628, 419, -0.045 + 0.008 * Math.sin(t * 0.8), IMG['mobile-wall.png']);
  drawPhone(1292, 419, 0.045 + 0.008 * Math.sin(t * 0.8 + 1.2), IMG['mobile-form.png']);
  c.restore();
}

// ---------- shot 11: end card ----------
function drawEndVisual(c, u, t) {
  c.save();
  c.fillStyle = '#130E1A'; c.fillRect(0, 0, W, H);
  let g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#1B1027'); g.addColorStop(0.5, '#170F21'); g.addColorStop(1, '#241019');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  glowBlob(c, 1400 + Math.sin(t * 0.55) * 40, 250, 860, '#FF5A3C', 0.32);
  glowBlob(c, 430 + Math.cos(t * 0.45) * 40, 850, 800, '#FF3D6E', 0.24);
  glowBlob(c, 980, 470, 720, '#8C4DFF', 0.13);
  c.save(); c.globalAlpha *= 0.5; silkRibbons(c, t, true); c.restore();
  c.fillStyle = prodDots(c); c.fillRect(0, 0, W, H);
  g = c.createLinearGradient(0, 820, 0, H);
  g.addColorStop(0, 'rgba(19,14,26,0)'); g.addColorStop(1, 'rgba(19,14,26,.88)');
  c.fillStyle = g; c.fillRect(0, 820, W, H - 820);

  const bk = smooth(seg(u, 0.14, 0.46));
  if (bk > 0.002) {
    const bLabel = 'PUBLIC BETA · FREE TO TRY';
    const bw = measure(c, bLabel, { size: 19.5, weight: 720, tracking: 3.0 });
    const pw = 58 + bw, px = 960 - pw / 2, py = 78 - 12 * (1 - easeOut(bk));
    c.save(); c.globalAlpha *= bk;
    fillRR(c, px, py, pw, 42, 21, 'rgba(255,90,82,.13)');
    strokeRR(c, px, py, pw, 42, 21, 'rgba(255,150,120,.42)', 1.6);
    circle(c, px + 26, py + 21, 5 + 1.5 * Math.sin(t * 4.2), '#FF7A6A');
    text(c, bLabel, px + 42, py + 27.2, { size: 19.5, weight: 720, color: '#FFD9CC', tracking: 3.0 });
    c.restore();
  }

  const mk = seg(u, 0.08, 0.58);
  if (mk > 0.002) {
    for (const t0 of [0.36, 0.62]) {
      const rk = seg(u, t0, t0 + 0.72);
      if (rk > 0 && rk < 1) {
        c.save(); c.globalAlpha = (1 - rk) * 0.5;
        c.strokeStyle = '#FF8A6B'; c.lineWidth = 3.5 * (1 - rk) + 1;
        c.beginPath(); c.arc(960, 300, 94 + 76 * easeOut(rk), 0, Math.PI * 2); c.stroke();
        c.restore();
      }
    }
    const ms = easeOutBack(mk);
    c.save(); c.globalAlpha *= clamp(mk * 2.4);
    c.translate(960, 300); c.rotate((1 - ms) * -0.35); c.scale(0.55 + 0.45 * ms, 0.55 + 0.45 * ms);
    drawMark(c, 0, 0, 132, true);
    c.restore();
  }

  const wk = smooth(seg(u, 0.24, 0.68));
  if (wk > 0.002) {
    text(c, 'Raveproof', 960, 522 + 26 * (1 - easeOut(wk)), { size: 88, weight: 800, color: '#FFF6EC', align: 'center', tracking: -4.2, alpha: wk });
  }

  const tk = smooth(seg(u, 0.36, 0.80));
  if (tk > 0.002) {
    const t1 = 'Testimonials that sell, ', t2 = 'minus the bloat.';
    const w1 = measure(c, t1, { size: 44, weight: 600, family: 'Fraunces', tracking: -0.6 });
    const w2 = measure(c, t2, { size: 44, weight: 600, family: 'Fraunces', style: 'italic', tracking: -0.6 });
    const x0 = 960 - (w1 + w2) / 2, yy = 594 + 18 * (1 - easeOut(tk));
    text(c, t1, x0, yy, { size: 44, weight: 600, family: 'Fraunces', color: 'rgba(255,246,236,.86)', tracking: -0.6, alpha: tk });
    text(c, t2, x0 + w1, yy, { size: 44, weight: 600, family: 'Fraunces', style: 'italic', color: '#FFB199', tracking: -0.6, alpha: tk });
  }

  const uk = seg(u, 0.54, 0.98);
  if (uk > 0.002) {
    const url = 'raveproof.app-test2.workers.dev';
    const uw = measure(c, url, { size: 35, weight: 720, tracking: -0.2 });
    const pw = 44 + uw + 22 + 50 + 16, ph = 86, px = 960 - pw / 2, py = 678 - ph / 2;
    const ue = easeOutBack(uk);
    c.save(); c.globalAlpha *= clamp(uk * 3);
    c.translate(960, 678); c.scale(0.84 + 0.16 * ue, 0.84 + 0.16 * ue); c.translate(-960, -678);
    c.save(); c.shadowColor = 'rgba(255,90,70,.5)'; c.shadowBlur = 46; c.shadowOffsetY = 16;
    fillRR(c, px, py, pw, ph, 43, '#FFF6EC'); c.restore();
    text(c, url, px + 44, 678 + 12.6, { size: 35, weight: 720, color: '#1B1425', tracking: -0.2 });
    const g2 = c.createLinearGradient(px + pw - 66, 0, px + pw - 16, 0);
    g2.addColorStop(0, '#FF3D6E'); g2.addColorStop(1, '#FF8A3D');
    circle(c, px + pw - 41, 678, 25, g2);
    arrow(c, px + pw - 41, 678, 22, '#FFFFFF', 0);
    c.restore();
  }

  const feats = ['Collect', 'Curate', 'Design', 'Embed', 'Measure'];
  const fw = feats.map(f => measure(c, f, { size: 23, weight: 680, tracking: 2.4 }));
  const dotGap = 46, total = fw.reduce((a, b) => a + b, 0) + dotGap * (feats.length - 1);
  let fx = 960 - total / 2;
  const fy = 800;
  for (let i = 0; i < feats.length; i++) {
    const fk = smooth(seg(u, 0.80 + i * 0.055, 1.04 + i * 0.055));
    if (fk > 0.002) text(c, feats[i], fx, fy + 10 * (1 - easeOut(fk)), { size: 23, weight: 680, color: 'rgba(255,246,236,.66)', tracking: 2.4, alpha: fk });
    if (i < feats.length - 1) {
      const dk = smooth(seg(u, 0.86 + i * 0.055, 1.08 + i * 0.055));
      if (dk > 0.002) circle(c, fx + fw[i] + dotGap / 2, fy - 8, 4.2 * dk, 'rgba(255,138,107,.9)');
    }
    fx += fw[i] + dotGap;
  }

  const fk = smooth(seg(u, 1.02, 1.34));
  if (fk > 0.002) {
    c.save(); c.globalAlpha *= fk;
    const lg = c.createLinearGradient(860, 0, 1060, 0);
    lg.addColorStop(0, 'rgba(255,246,236,0)'); lg.addColorStop(0.5, 'rgba(255,246,236,.24)'); lg.addColorStop(1, 'rgba(255,246,236,0)');
    c.fillStyle = lg; c.fillRect(860, 918, 200, 1.6);
    text(c, 'Free during public beta · Pro features unlocked · No card required', 960, 970, { size: 21.5, weight: 540, color: 'rgba(255,246,236,.56)', align: 'center' });
    text(c, 'React 19 · Hono · Cloudflare Workers · D1', 960, 1010, { size: 18, weight: 560, color: 'rgba(255,246,236,.34)', align: 'center', tracking: 1.2 });
    c.restore();
  }
  c.restore();
}

// ---------- persistent chrome: brand pill (top-left) + context tag (top-right) ----------
function drawProductChrome(c, shot, alpha = 1) {
  c.save(); c.globalAlpha *= alpha;
  const wm = 'Raveproof';
  const ww = measure(c, wm, { size: 23, weight: 780, tracking: -1.0 });
  const pw = 18 + 32 + 11 + ww + 20, px = 44, py = 34, ph = 54;
  fillRR(c, px, py, pw, ph, 27, 'rgba(17,12,24,.82)');
  strokeRR(c, px, py, pw, ph, 27, 'rgba(255,255,255,.15)', 1.5);
  drawMark(c, px + 18 + 16, py + 27, 32);
  text(c, wm, px + 18 + 32 + 11, py + 34.2, { size: 23, weight: 780, color: '#FFF6EC', tracking: -1.0 });
  if (shot.tag) {
    const tw = measure(c, shot.tag, { size: 18, weight: 640, tracking: 1.9 });
    const twd = tw + 36, tx = W - 44 - twd, ty = 38, th = 46;
    fillRR(c, tx, ty, twd, th, 23, 'rgba(17,12,24,.74)');
    strokeRR(c, tx, ty, twd, th, 23, 'rgba(255,255,255,.13)', 1.5);
    text(c, shot.tag, tx + 18, ty + 29.4, { size: 18, weight: 640, color: 'rgba(255,246,236,.84)', tracking: 1.9 });
  }
  c.restore();
}

// ---------- caption bar ----------
function drawBarBg(c) {
  const g = c.createLinearGradient(0, 728, 0, PRODUCT.BAR);
  g.addColorStop(0, 'rgba(19,14,26,0)'); g.addColorStop(1, 'rgba(19,14,26,1)');
  c.fillStyle = g; c.fillRect(0, 728, W, PRODUCT.BAR - 728);
  c.fillStyle = '#130E1A'; c.fillRect(0, PRODUCT.BAR, W, H - PRODUCT.BAR);
  const lg = c.createLinearGradient(0, 0, W, 0);
  lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.18, 'rgba(255,246,236,.05)');
  lg.addColorStop(0.52, 'rgba(255,138,61,.55)'); lg.addColorStop(0.86, 'rgba(255,246,236,.07)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = lg; c.fillRect(0, PRODUCT.BAR - 1, W, 2);
  const gg = c.createRadialGradient(150, H, 0, 150, H, 560);
  gg.addColorStop(0, 'rgba(255,61,110,.13)'); gg.addColorStop(1, 'rgba(255,61,110,0)');
  c.fillStyle = gg; c.fillRect(0, PRODUCT.BAR, 760, H - PRODUCT.BAR);
}
function drawProductKicker(c, s, u) {
  const k = smooth(seg(u, 0.05, 0.34)); if (k <= 0.002) return;
  const tw = measure(c, s.kicker, { size: 19.5, weight: 750, tracking: 2.6 });
  const pw = 32 + tw + 18, ph = 36, x = 88, y = 846 + 10 * (1 - easeOut(k));
  c.save(); c.globalAlpha *= k;
  fillRR(c, x, y, pw, ph, 18, 'rgba(255,246,236,.065)');
  strokeRR(c, x, y, pw, ph, 18, 'rgba(255,246,236,.15)', 1.5);
  circle(c, x + 18, y + 18, 4.8, '#FF7A6A');
  text(c, s.kicker, x + 32, y + 24.5, { size: 19.5, weight: 750, color: '#FFE6D8', tracking: 2.6 });
  c.restore();
}
function makeHlGrad(c, x, w) {
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#FF6E86'); g.addColorStop(1, '#FFB05C');
  return g;
}
function drawProductHeadline(c, s, u) {
  const words = s.head.split(' ');
  const hl = new Set(s.hl || []);
  const track = -0.9, fo = { weight: 600, family: 'Fraunces', tracking: track };
  let size = 62, widths = words.map(w => measure(c, w, { ...fo, size }));
  let spaceW = measure(c, ' ', { ...fo, size }) + 1.5;
  let total = widths.reduce((a, b) => a + b, 0) + spaceW * (words.length - 1);
  if (total > 1744) {
    size = 62 * 1744 / total;
    widths = words.map(w => measure(c, w, { ...fo, size }));
    spaceW = measure(c, ' ', { ...fo, size }) + 1.5;
  }
  c.save();
  c.font = fontStr(600, size, 'Fraunces'); c.textBaseline = 'alphabetic';
  try { c.letterSpacing = track + 'px'; } catch (e) {}
  let x = 88;
  for (let i = 0; i < words.length; i++) {
    const a = 0.13 + i * 0.042, k = smooth(seg(u, a, a + 0.34));
    if (k > 0.002) {
      const yy = 950 + 30 * (1 - easeOut(k));
      c.save();
      c.globalAlpha *= k;
      c.fillStyle = hl.has(i) ? makeHlGrad(c, x, widths[i]) : '#FFF6EC';
      c.fillText(words[i], x, yy);
      c.restore();
    }
    x += widths[i] + spaceW;
  }
  c.restore();
}
function drawProductSub(c, s, u) {
  const k = smooth(seg(u, 0.42, 0.80)); if (k <= 0.002) return;
  const fo = { weight: 500, tracking: 0.1 };
  let size = 25.5;
  const w0 = measure(c, s.sub, { ...fo, size });
  if (w0 > 1744) size = 25.5 * 1744 / w0;
  text(c, s.sub, 88, 1004 + 12 * (1 - easeOut(k)), { size, weight: 500, color: 'rgba(255,246,236,.66)', tracking: 0.1, alpha: k });
}
function drawProductPips(c, idx) {
  const n = PRODUCT.N, gap = 8, aw = 40, iw = 12;
  const total = aw + (n - 1) * iw + (n - 1) * gap;
  let x = W - 88 - total;
  for (let i = 0; i < n; i++) {
    const w = i === idx ? aw : iw;
    fillRR(c, x, 861, w, 6, 3, i === idx ? '#FF8A6B' : 'rgba(255,246,236,.2)');
    x += w + gap;
  }
  text(c, `${String(idx + 1).padStart(2, '0')} / ${n}`, W - 88 - total - 22, 870, { size: 18, weight: 640, color: 'rgba(255,246,236,.44)', align: 'right', tracking: 1.4 });
}
function drawProductBar(c, idx, u, alpha = 1) {
  const s = SHOTS[idx];
  c.save(); c.globalAlpha *= alpha;
  drawBarBg(c);
  drawProductPips(c, idx);
  drawProductKicker(c, s, u);
  drawProductHeadline(c, s, u);
  drawProductSub(c, s, u);
  c.restore();
}
