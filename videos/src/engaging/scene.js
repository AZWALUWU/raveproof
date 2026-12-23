'use strict';

const DUR = 12;
const STATIONS = [
  { num: '01', label: 'COLLECT', cx: 760, cy: 1000, draw: drawFormStation },
  { num: '02', label: 'CURATE', cx: 2460, cy: 2260, draw: drawInboxStation },
  { num: '03', label: 'DESIGN', cx: 720, cy: 3560, draw: drawDesignStation },
  { num: '04', label: 'EMBED', cx: 2420, cy: 4860, draw: drawEmbedStation },
  { num: '05', label: 'MEASURE', cx: 780, cy: 6140, draw: drawAnalyticsStation },
];
const CONTACT_LOCAL = [[824, 930], [848, 438], [856, 338], [834, 424], [856, 386]];
const PARK_DELTA = [[60, -112], [44, -118], [52, -104], [44, -112], [46, -108]];
const CONTACTS = STATIONS.map((st, i) => ({ x: st.cx - 480 + CONTACT_LOCAL[i][0], y: st.cy - 560 + CONTACT_LOCAL[i][1] }));
const PARKS = CONTACTS.map((c, i) => ({ x: c.x + PARK_DELTA[i][0], y: c.y + PARK_DELTA[i][1] }));
const HERO = {
  L: [0, 1.75, 4.15, 6.55, 8.90],
  P: [0.06, 2.00, 4.40, 6.80, 9.12],
  D: [0.52, 3.08, 5.48, 7.95, 9.95],
  R: 42,
};
const FINAL_START = HERO.D[4];
const RESET = STATIONS.map((_, i) => { const a = 10.30 + (4 - i) * 0.17; return [a, a + 0.42]; });
const LEG_CTRL = [[2480, 1290], [1560, 2610], [2470, 3740], [1620, 5340]];
const FINAL_CTRL = [3150, 3560];
const OV_CAM = { x: 1590, y: 3570, zoom: 0.27 };

function stationK(i, t) {
  const grow = smooth(seg(t, HERO.P[i] + 0.02, HERO.P[i] + 0.32));
  return grow * (1 - smooth(seg(t, RESET[i][0], RESET[i][1])));
}
function activeAt(i, t, over) {
  if (i === 0) return ((1 - smooth(seg(t, HERO.D[0], HERO.D[0] + 0.28))) + smooth(seg(t, 11.62, 11.96))) * (1 - over);
  return smooth(seg(t, HERO.L[i] - 0.12, HERO.L[i] + 0.2)) * (1 - smooth(seg(t, HERO.D[i], HERO.D[i] + 0.3))) * (1 - over);
}

// ---------- hero path ----------
function qbez(a, c, b, s) {
  const m = 1 - s;
  return { x: m * m * a.x + 2 * m * s * c[0] + s * s * b.x, y: m * m * a.y + 2 * m * s * c[1] + s * s * b.y };
}
function dwellRaw(i, t) {
  const hop = easeInOut(seg(t, HERO.P[i] + 0.14, HERO.P[i] + 0.46));
  return {
    x: lerp(CONTACTS[i].x, PARKS[i].x, hop),
    y: lerp(CONTACTS[i].y, PARKS[i].y, hop) + Math.sin(t * 5.2 + i * 1.3) * 4 * hop,
    mode: 'dwell', i, s: 0, u: 0,
  };
}
function heroRaw(t) {
  t = clamp(t, 0, DUR);
  if (t < HERO.D[0]) return dwellRaw(0, t);
  for (let i = 0; i < 4; i++) {
    if (t < HERO.L[i + 1]) {
      const u = seg(t, HERO.D[i], HERO.L[i + 1]), s = easeInOut(u);
      const p = qbez(PARKS[i], LEG_CTRL[i], CONTACTS[i + 1], s);
      return { x: p.x, y: p.y, mode: 'travel', i, s, u };
    }
    if (t < HERO.D[i + 1]) return dwellRaw(i + 1, t);
  }
  const u = seg(t, FINAL_START, DUR);
  const s = 0.5 * easeInOut(seg(u, 0, 0.40)) + 0.5 * easeInOut(seg(u, 0.60, 1.0));
  const p = qbez(PARKS[4], FINAL_CTRL, CONTACTS[0], s);
  return { x: p.x, y: p.y, mode: 'final', i: 4, s, u };
}

// ---------- camera ----------
function closeCam(i) { return { x: STATIONS[i].cx, y: STATIONS[i].cy - 80, zoom: 1.05 }; }
function camAt(t) {
  t = clamp(t, 0, DUR);
  if (t <= HERO.D[0]) return { ...closeCam(0), rot: 0, over: 0, cap: 0, hud: 1 };
  for (let i = 0; i < 4; i++) {
    if (t < HERO.L[i + 1]) {
      const u = seg(t, HERO.D[i], HERO.L[i + 1]);
      const k = easeInOut(u), bell = Math.sin(Math.PI * clamp(u));
      const a = closeCam(i), b = closeCam(i + 1);
      let x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k);
      const h = heroRaw(t);
      x += (h.x - x) * 0.38 * bell; y += (h.y - y) * 0.28 * bell;
      return { x, y, zoom: lerp(1.05, 0.70, bell), rot: 0, over: 0, cap: 0, hud: 1 };
    }
    if (t < HERO.D[i + 1]) return { ...closeCam(i + 1), rot: 0, over: 0, cap: 0, hud: 1 };
  }
  const u = seg(t, FINAL_START, DUR);
  const a = easeInOut(seg(u, 0, 0.40)), b = easeInOut(seg(u, 0.68, 1.0));
  const over = a * (1 - b);
  const cap = smooth(seg(u, 0.06, 0.16)) * (1 - smooth(seg(u, 0.66, 0.74)));
  const hud = (1 - smooth(seg(u, 0, 0.085))) + smooth(seg(u, 0.86, 0.97));
  const c4 = closeCam(4), c0 = closeCam(0);
  let x = lerp(c4.x, OV_CAM.x, a), y = lerp(c4.y, OV_CAM.y, a), zoom = lerp(c4.zoom, OV_CAM.zoom, a);
  x = lerp(x, c0.x, b); y = lerp(y, c0.y, b); zoom = lerp(zoom, c0.zoom, b);
  return { x, y, zoom, rot: -0.04 * over, over, cap, hud };
}

// ---------- hero pose ----------
function heroPose(t) {
  const p = heroRaw(t);
  const dt = 0.012;
  let vx = 0, vy = 0;
  if (t > dt) { const b = heroRaw(t - dt); vx = (p.x - b.x) / dt; vy = (p.y - b.y) / dt; }
  const speed = Math.hypot(vx, vy);
  let angle = 0, stretch = 0;
  let sx = 1, sy = 1;
  if (p.mode === 'dwell') {
    const dl = t - HERO.L[p.i];
    if (dl >= 0 && dl < 0.5) { const q = Math.exp(-dl * 9) * Math.sin(dl * 24) * 0.26; sx *= 1 + q; sy *= 1 - q; }
    const pr = pressAmt(t, HERO.P[p.i]);
    sx *= 1 + 0.14 * pr; sy *= 1 - 0.17 * pr;
    const br = 1 + 0.018 * Math.sin(t * 4.4 + p.i);
    sx *= br; sy *= br;
  } else {
    if (speed > 20) { angle = Math.atan2(vy, vx); stretch = clamp(speed / 5200, 0, 0.34); }
    sx = 1 + stretch; sy = 1 - stretch * 0.55;
    const rotAmt = clamp(stretch / 0.09, 0, 1);
    angle = angle * rotAmt + Math.sin(t * 8) * 0.05 * clamp(stretch / 0.15);
    if (p.mode === 'final') {
      const slow = Math.max(0, 1 - Math.abs(p.s - 0.5) * 2);
      angle += Math.sin(t * 3.4) * 0.22 * slow;
      const br = 1 + 0.03 * slow * Math.max(0, Math.sin(t * 3.4));
      sx *= br; sy *= br;
    }
  }
  const cam = camAt(t);
  return { ...p, angle, sx, sy, speed, stretch, boost: Math.max(1, 0.90 / cam.zoom), cam };
}

// ---------- world background ----------
let _dotPat = null;
function dotPattern(ctx) {
  if (!_dotPat) {
    const c = document.createElement('canvas'); c.width = 140; c.height = 140;
    const g = c.getContext('2d'); g.fillStyle = 'rgba(255,246,236,.10)';
    g.beginPath(); g.arc(70, 70, 3.4, 0, Math.PI * 2); g.fill();
    _dotPat = ctx.createPattern(c, 'repeat');
  }
  return _dotPat;
}
function fillRad(ctx, x, y, r, col, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function drawWorldBg(ctx, t, cam) {
  fillRad(ctx, 1650, 2300, 1750, '#FF3D6E', 0.17);
  fillRad(ctx, 1050, 4800, 1750, '#FF8A3D', 0.14);
  fillRad(ctx, 800, 850, 1200, '#7C5CFF', 0.13);
  fillRad(ctx, 2500, 6100, 1350, '#FF3D6E', 0.10);
  ctx.fillStyle = dotPattern(ctx); ctx.fillRect(-950, -750, 5300, 8500);
  STATIONS.forEach((st, i) => {
    const left = i % 2 === 0;
    const nx = left ? st.cx - 552 : st.cx + 552;
    text(ctx, st.num, nx, st.cy + 104, { size: 300, weight: 800, color: 'rgba(255,246,236,.055)', align: left ? 'right' : 'left', tracking: -12 });
  });
}

function strokeRoute(ctx, leg, i) {
  if (leg < 4) {
    const a = PARKS[leg], c = LEG_CTRL[leg], b = CONTACTS[leg + 1];
    ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(c[0], c[1], b.x, b.y);
  } else {
    const a = PARKS[4], c = FINAL_CTRL, b = CONTACTS[0];
    ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(c[0], c[1], b.x, b.y);
  }
}
function drawRoute(ctx, t, cam) {
  const over = cam.over;
  ctx.save();
  ctx.lineCap = 'round'; ctx.setLineDash([2, 28]); ctx.lineWidth = 10;
  ctx.strokeStyle = `rgba(255,238,224,${0.18 + 0.42 * over})`;
  ctx.shadowColor = `rgba(255,104,74,${0.55 + 0.35 * over})`; ctx.shadowBlur = 20;
  ctx.beginPath();
  for (let leg = 0; leg < 5; leg++) strokeRoute(ctx, leg, leg);
  ctx.stroke();
  ctx.restore();
  if (over > 0.01) {
    ctx.save(); ctx.globalAlpha = over;
    CONTACTS.forEach((c, i) => {
      circle(ctx, c.x, c.y, 22, 'rgba(255,246,236,.95)');
      circle(ctx, c.x, c.y, 12, '#FF5A5F');
      const left = i % 2 === 0;
      text(ctx, STATIONS[i].label, left ? c.x - 54 : c.x + 54, c.y - 36, {
        size: 50, weight: 760, color: '#FFF6EC', align: left ? 'right' : 'left', tracking: 3.6,
      });
    });
    ctx.restore();
  }
}

// ---------- hero ----------
function drawHeroToken(ctx, R, t) {
  // glow
  let g = ctx.createRadialGradient(0, 0, R * 0.4, 0, 0, R * 2.6);
  g.addColorStop(0, 'rgba(255,112,86,.5)'); g.addColorStop(0.5, 'rgba(255,70,110,.16)'); g.addColorStop(1, 'rgba(255,70,110,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 2.6, 0, Math.PI * 2); ctx.fill();
  // tail (trails behind motion)
  ctx.save();
  const tg = ctx.createLinearGradient(-R * 0.8, R * 0.6, -R * 0.1, R * 1.3);
  tg.addColorStop(0, '#FF5A76'); tg.addColorStop(1, '#FF8A3D');
  ctx.fillStyle = tg; ctx.beginPath();
  ctx.moveTo(-R * 0.52, R * 0.78);
  ctx.quadraticCurveTo(-R * 0.68, R * 1.1, -R * 0.78, R * 1.38);
  ctx.quadraticCurveTo(-R * 0.42, R * 1.2, -R * 0.08, R * 0.9);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // body
  ctx.save();
  ctx.shadowColor = 'rgba(255,74,96,.6)'; ctx.shadowBlur = R * 0.75; ctx.shadowOffsetY = R * 0.22;
  const bg = ctx.createLinearGradient(-R, -R, R, R);
  bg.addColorStop(0, '#FF4D79'); bg.addColorStop(0.55, '#FF5A5F'); bg.addColorStop(1, '#FF9A42');
  fillRR(ctx, -R, -R, R * 2, R * 2, R * 0.58, bg);
  ctx.restore();
  // gloss
  ctx.save(); rr(ctx, -R, -R, R * 2, R * 2, R * 0.58); ctx.clip();
  let hl = ctx.createLinearGradient(0, -R, 0, R * 0.4);
  hl.addColorStop(0, 'rgba(255,255,255,.42)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hl; ctx.beginPath(); ctx.ellipse(-R * 0.08, -R * 0.9, R * 0.86, R * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  let sh = ctx.createLinearGradient(0, R * 0.2, 0, R);
  sh.addColorStop(0, 'rgba(140,20,40,0)'); sh.addColorStop(1, 'rgba(140,20,40,.26)');
  ctx.fillStyle = sh; ctx.fillRect(-R, 0, R * 2, R);
  ctx.restore();
  strokeRR(ctx, -R, -R, R * 2, R * 2, R * 0.58, 'rgba(255,255,255,.42)', R * 0.06);
  // heart
  const hs = R * 0.5, hy = R * 0.04;
  ctx.save(); ctx.shadowColor = 'rgba(150,25,50,.38)'; ctx.shadowBlur = R * 0.2; ctx.shadowOffsetY = R * 0.07;
  ctx.beginPath();
  ctx.moveTo(0, hy + hs * 0.72);
  ctx.bezierCurveTo(-hs * 1.3, hy + hs * 0.06, -hs * 0.95, hy - hs * 0.82, 0, hy - hs * 0.24);
  ctx.bezierCurveTo(hs * 0.95, hy - hs * 0.82, hs * 1.3, hy + hs * 0.06, 0, hy + hs * 0.72);
  ctx.closePath(); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.restore();
}
function drawHeroLayer(ctx, t, cam) {
  const pose = heroPose(t);
  const R = HERO.R * pose.boost;
  // landing rings + press ripples sit on the card controls
  for (let i = 0; i < 5; i++) {
    const dl = t - HERO.L[i];
    if (dl >= 0 && dl < 0.42) {
      const kk = dl / 0.42;
      ctx.save(); ctx.globalAlpha = (1 - kk) * 0.55;
      ctx.strokeStyle = '#FF8A6B'; ctx.lineWidth = 8 * (1 - kk) + 2;
      ctx.beginPath(); ctx.arc(CONTACTS[i].x, CONTACTS[i].y, 44 + dl * 260, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    const dp = t - HERO.P[i];
    if (dp >= 0 && dp < 0.5) {
      const kk = dp / 0.5;
      ctx.save(); ctx.globalAlpha = (1 - kk) * 0.7;
      ctx.strokeStyle = '#FFE9D8'; ctx.lineWidth = 6 * (1 - kk) + 2;
      ctx.beginPath(); ctx.arc(CONTACTS[i].x, CONTACTS[i].y, 46 + dp * 190, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }
  // trail
  if (pose.mode !== 'dwell') {
    for (let k = 5; k >= 1; k--) {
      const tt = t - k * 0.035;
      if (tt < 0) continue;
      const rp = heroRaw(tt);
      const len = Math.hypot(rp.x - pose.x, rp.y - pose.y);
      if (len < 8) continue;
      ctx.save(); ctx.globalAlpha = 0.26 * (1 - k / 6.5) * clamp(len / 140);
      circle(ctx, rp.x, rp.y, R * (0.92 - k * 0.07), k < 3 ? '#FF6A5A' : '#FF8A4A');
      ctx.restore();
    }
  }
  ctx.save(); ctx.translate(pose.x, pose.y); ctx.rotate(pose.angle); ctx.scale(pose.sx, pose.sy);
  drawHeroToken(ctx, R, t);
  ctx.restore();
}

// ---------- HUD & screen fx ----------
function stepInfo(t) {
  if (t >= FINAL_START) return { i: 0, prev: 0, k: 1 };
  let i = 0;
  for (let s = 0; s < 5; s++) if (t >= HERO.L[s]) i = s;
  if (i === 0) return { i: 0, prev: 0, k: 1 };
  return { i, prev: i - 1, k: smooth(seg(t, HERO.L[i] - 0.05, HERO.L[i] + 0.28)) };
}
function drawStepLabel(ctx, idx, alpha) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  text(ctx, `${STATIONS[idx].num} / 05`, 1016, 78, { size: 22, weight: 680, color: 'rgba(255,246,236,.62)', align: 'right', tracking: 1.6 });
  text(ctx, STATIONS[idx].label, 1016, 114, { size: 27, weight: 770, color: '#FFF6EC', align: 'right', tracking: 3.4 });
  ctx.restore();
}
function drawScreenFx(ctx, t, cam) {
  let g = ctx.createLinearGradient(0, 0, 0, 270);
  g.addColorStop(0, 'rgba(9,6,14,.78)'); g.addColorStop(1, 'rgba(9,6,14,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 270);
  g = ctx.createLinearGradient(0, H - 300, 0, H);
  g.addColorStop(0, 'rgba(9,6,14,0)'); g.addColorStop(1, 'rgba(9,6,14,.88)');
  ctx.fillStyle = g; ctx.fillRect(0, H - 300, W, 300);
  g = ctx.createLinearGradient(0, 0, 130, 0);
  g.addColorStop(0, 'rgba(9,6,14,.5)'); g.addColorStop(1, 'rgba(9,6,14,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 130, H);
  g = ctx.createLinearGradient(W, 0, W - 130, 0);
  g.addColorStop(0, 'rgba(9,6,14,.5)'); g.addColorStop(1, 'rgba(9,6,14,0)');
  ctx.fillStyle = g; ctx.fillRect(W - 130, 0, 130, H);

  const hud = cam.hud, cap = cam.cap;
  if (hud > 0.01) {
    ctx.save(); ctx.globalAlpha = hud;
    drawMark(ctx, 66, 80, 48);
    text(ctx, 'Raveproof', 100, 92, { size: 31, weight: 770, color: '#FFF6EC', tracking: -1.2 });
    const si = stepInfo(t);
    if (si.k < 0.999) drawStepLabel(ctx, si.prev, 1 - si.k);
    drawStepLabel(ctx, si.i, si.k);
    // progress pills
    let dx = 455;
    for (let i = 0; i < 5; i++) {
      const wD = i === si.i ? 58 : 16;
      fillRR(ctx, dx, 1832, wD, 10, 5, i === si.i ? '#FF8A6B' : 'rgba(255,246,236,.3)');
      dx += wD + 12;
    }
    ctx.restore();
  }
  if (cap > 0.01) {
    ctx.save(); ctx.globalAlpha = cap;
    text(ctx, 'THE WHOLE LOOP', 540, 64, { size: 21, weight: 720, color: 'rgba(255,246,236,.58)', align: 'center', tracking: 6 });
    fillRR(ctx, 540 - 32, 1802, 64, 5, 2.5, '#FF8A6B');
    text(ctx, 'Collect  ·  Curate  ·  Design  ·  Embed  ·  Measure', 540, 1872, { size: 28.5, weight: 600, color: '#FFF6EC', align: 'center' });
    ctx.restore();
  }
}

// ---------- frame ----------
function seek(time) {
  const t = ((time % DUR) + DUR) % DUR;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.fillStyle = '#110D18'; ctx.fillRect(0, 0, W, H);
  const cam = camAt(t);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.rotate(cam.rot); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y);
  drawWorldBg(ctx, t, cam);
  drawRoute(ctx, t, cam);
  for (let i = 0; i < 5; i++) {
    STATIONS[i].draw(ctx, t, stationK(i, t), STATIONS[i], activeAt(i, t, cam.over));
  }
  drawHeroLayer(ctx, t, cam);
  ctx.restore();
  drawScreenFx(ctx, t, cam);
}
