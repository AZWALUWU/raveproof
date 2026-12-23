'use strict';
const W = 1080, H = 1920;
const C = {
  cream: '#F8F2EA', paper: '#FFFBF6', ink: '#1B1425', muted: '#72677B', line: '#E7DACB',
  coral: '#FF3D6E', orange: '#FF8A3D', plum: '#2A1633', sage: '#3F6B5A', amber: '#F0A32F',
  gold: '#E8A526', white: '#FFFFFF', soft: '#F3EAE0',
};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
const easeIn = u => Math.pow(clamp(u), 3);
const easeInOut = u => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const easeOutQuint = u => 1 - Math.pow(1 - clamp(u), 5);
const easeOutBack = u => { u = clamp(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const pulse = (t, a, b, fi = 0.3, fo = 0.3) => smooth(seg(t, a, a + fi)) * (1 - smooth(seg(t, b - fo, b)));
const fadeInOut = (t, a, b, fi = 0.4, fo = 0.4) => Math.min(smooth(seg(t, a, a + fi)), 1 - smooth(seg(t, b - fo, b)));
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function hexRgb(hex) {
  const h = hex.replace('#', '');
  const s = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
function rgba(hex, a = 1) { const [r, g, b] = hexRgb(hex); return `rgba(${r},${g},${b},${a})`; }
function mix(c1, c2, u) {
  const a = hexRgb(c1), b = hexRgb(c2); u = clamp(u);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], u)).toString(16).padStart(2, '0')).join('');
}

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
function fillRR(ctx, x, y, w, h, r, fill) { rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function strokeRR(ctx, x, y, w, h, r, stroke, lw = 2) { rr(ctx, x, y, w, h, r); ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
function shadowed(ctx, color, blur, oy, draw) {
  ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy; draw(); ctx.restore();
}
function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }

function fontStr(weight, size, family = 'Inter', style = 'normal') {
  return `${style} ${weight} ${size}px '${family}', system-ui, sans-serif`;
}
function text(ctx, str, x, y, o = {}) {
  const { size = 32, weight = 500, family = 'Inter', style = 'normal', color = C.ink, align = 'left', baseline = 'alphabetic', alpha = 1, tracking = 0, maxWidth } = o;
  if (alpha <= 0) return 0;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = fontStr(weight, size, family, style);
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = baseline;
  try { ctx.letterSpacing = tracking + 'px'; } catch (e) {}
  if (maxWidth) ctx.fillText(str, x, y, maxWidth); else ctx.fillText(str, x, y);
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}
function measure(ctx, str, o = {}) {
  const { size = 32, weight = 500, family = 'Inter', style = 'normal', tracking = 0 } = o;
  ctx.save(); ctx.font = fontStr(weight, size, family, style);
  try { ctx.letterSpacing = tracking + 'px'; } catch (e) {}
  const w = ctx.measureText(str).width; ctx.restore(); return w;
}
function wrapLines(ctx, str, maxWidth, o = {}) {
  const words = str.split(/\s+/).filter(Boolean), lines = []; let line = '';
  ctx.save(); ctx.font = fontStr(o.weight || 500, o.size || 28, o.family || 'Inter', o.style || 'normal');
  try { ctx.letterSpacing = (o.tracking || 0) + 'px'; } catch (e) {}
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; } else line = test;
  }
  if (line) lines.push(line);
  ctx.restore(); return lines;
}

function drawStar(ctx, cx, cy, r, fill, stroke) {
  ctx.save(); ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 === 0 ? r : r * 0.45;
    const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.restore();
}
function starRow(ctx, x, y, size = 26, count = 5, color = C.gold, dim = '#E3D6C7') {
  for (let i = 0; i < 5; i++) drawStar(ctx, x + i * size * 1.25, y, size, i < count ? color : dim);
}

function drawMark(ctx, cx, cy, size, glow = false) {
  const x = cx - size / 2, y = cy - size / 2, r = size * 0.27;
  const g = ctx.createLinearGradient(x, y, x + size, y + size);
  g.addColorStop(0, '#FF3D6E'); g.addColorStop(1, '#FF8A3D');
  ctx.save();
  if (glow) { ctx.shadowColor = 'rgba(255,90,70,.55)'; ctx.shadowBlur = size * 0.55; ctx.shadowOffsetY = size * 0.08; }
  rr(ctx, x, y, size, size, r); ctx.fillStyle = g; ctx.fill();
  ctx.restore();
  // speech bubble
  const bw = size * 0.62, bh = size * 0.46, bx = cx - bw / 2, by = cy - bh / 2 - size * 0.035;
  ctx.save();
  rr(ctx, bx, by, bw, bh, size * 0.13); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.13, by + bh - 2);
  ctx.lineTo(cx - size * 0.2, by + bh + size * 0.135);
  ctx.lineTo(cx + size * 0.015, by + bh - 2);
  ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
  // heart
  const hs = size * 0.17, hx = cx, hy = by + bh * 0.5;
  ctx.beginPath();
  ctx.moveTo(hx, hy + hs * 0.62);
  ctx.bezierCurveTo(hx - hs * 1.15, hy + hs * 0.02, hx - hs * 0.82, hy - hs * 0.72, hx, hy - hs * 0.22);
  ctx.bezierCurveTo(hx + hs * 0.82, hy - hs * 0.72, hx + hs * 1.15, hy + hs * 0.02, hx, hy + hs * 0.62);
  ctx.closePath(); ctx.fillStyle = '#FF3D6E'; ctx.fill();
  ctx.restore();
}
function drawWordmark(ctx, x, y, size, color = '#fff', align = 'left') {
  return text(ctx, 'Raveproof', x, y, { size, weight: 780, color, align, tracking: -size * 0.045 });
}

function silkRibbons(ctx, t, dark = false) {
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.rotate(-0.34); ctx.translate(-W / 2, -H / 2);
  const bands = dark
    ? [['#FF3D6E', 0.20], ['#FF8A3D', 0.17], ['#B14BFF', 0.13], ['#FF6C7A', 0.14], ['#FFB36B', 0.10]]
    : [['#FF3D6E', 0.08], ['#FF8A3D', 0.09], ['#FFB36B', 0.07], ['#FF5B7A', 0.05]];
  for (let i = 0; i < bands.length; i++) {
    const [col, a] = bands[i];
    const y0 = -420 + i * 300 + Math.sin(t * 0.24 + i * 1.7) * 70;
    const x0 = -500 + Math.cos(t * 0.19 + i * 1.1) * 150;
    const g = ctx.createLinearGradient(x0, 0, x0 + 1500, 0);
    g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.28, rgba(col, a)); g.addColorStop(0.62, rgba(col, a * 0.85)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(x0, y0 + 110);
    ctx.bezierCurveTo(x0 + 520, y0 - 90 + Math.sin(t * 0.3 + i) * 40, x0 + 1050, y0 + 280, x0 + 2600, y0 + 30);
    ctx.lineTo(x0 + 2600, y0 + 250);
    ctx.bezierCurveTo(x0 + 1500, y0 + 430, x0 + 700, y0 + 80, x0, y0 + 310);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawCreamBg(ctx, t) {
  ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
  const g1 = ctx.createRadialGradient(1660 + Math.sin(t * 0.2) * 40, 70, 0, 1660, 70, 760);
  g1.addColorStop(0, 'rgba(255,138,61,.14)'); g1.addColorStop(1, 'rgba(255,138,61,0)');
  ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
  const g2 = ctx.createRadialGradient(120 + Math.cos(t * 0.17) * 40, 1020, 0, 120, 1020, 700);
  g2.addColorStop(0, 'rgba(255,61,110,.09)'); g2.addColorStop(1, 'rgba(255,61,110,0)');
  ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
  silkRibbons(ctx, t, false);
}
function drawDarkBg(ctx, t, energy = 1) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#1A0D24'); g.addColorStop(0.48, '#3A1433'); g.addColorStop(1, '#5A1B2A');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const glow1 = ctx.createRadialGradient(1340 + Math.sin(t * 0.25) * 70, 330, 0, 1340, 330, 880);
  glow1.addColorStop(0, `rgba(255,110,64,${0.42 * energy})`); glow1.addColorStop(0.55, 'rgba(255,61,110,.14)'); glow1.addColorStop(1, 'rgba(255,61,110,0)');
  ctx.fillStyle = glow1; ctx.fillRect(0, 0, W, H);
  const glow2 = ctx.createRadialGradient(330 + Math.cos(t * 0.21) * 50, 860, 0, 330, 860, 760);
  glow2.addColorStop(0, `rgba(255,61,110,${0.34 * energy})`); glow2.addColorStop(1, 'rgba(255,61,110,0)');
  ctx.fillStyle = glow2; ctx.fillRect(0, 0, W, H);
  silkRibbons(ctx, t, true);
}

// macOS-like arrow cursor
function drawCursor(ctx, x, y, press = 0, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale * (1 - press * 0.08), scale * (1 - press * 0.08));
  ctx.shadowColor = 'rgba(20,10,20,.28)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 44); ctx.lineTo(12, 33); ctx.lineTo(21, 53); ctx.lineTo(30, 48); ctx.lineTo(21, 29); ctx.lineTo(37, 28);
  ctx.closePath(); ctx.fillStyle = '#16101d'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  ctx.moveTo(4, 8); ctx.lineTo(4, 35); ctx.lineTo(12, 27); ctx.lineTo(21, 46); ctx.lineTo(25, 44); ctx.lineTo(16, 25); ctx.lineTo(29, 24);
  ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.restore();
}
function cursorAt(points, u) {
  // points: [[t, x, y], ...] eased between keys
  if (u <= points[0][0]) return { x: points[0][1], y: points[0][2] };
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    if (u <= b[0]) { const k = smooth(seg(u, a[0], b[0])); return { x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k) }; }
  }
  const p = points[points.length - 1]; return { x: p[1], y: p[2] };
}
function clickAge(u, clickTimes) {
  for (const ct of clickTimes) if (u >= ct && u < ct + 0.28) return u - ct;
  return -1;
}
function drawClick(ctx, x, y, age, color = C.coral) {
  if (age < 0) return;
  const k = age / 0.28;
  ctx.save(); ctx.globalAlpha = (1 - k) * 0.85;
  ctx.beginPath(); ctx.arc(x, y, 8 + k * 34, 0, Math.PI * 2); ctx.strokeStyle = color; ctx.lineWidth = 4 * (1 - k * 0.6); ctx.stroke();
  ctx.restore();
}
function pressAt(u, clickTimes) {
  for (const ct of clickTimes) if (u >= ct - 0.08 && u <= ct + 0.16) { const k = (u - (ct - 0.08)) / 0.24; return Math.sin(k * Math.PI); }
  return 0;
}

// mixed-font line: parts = [{text, size, weight, family, style, color, hl}]
function partsWidth(ctx, parts) { return parts.reduce((s, p) => s + measure(ctx, p.text, p), 0); }
function drawRichLine(ctx, parts, cx, y, o = {}) {
  const { alpha = 1, progress = 1, tracking = 0 } = o;
  const total = partsWidth(ctx, parts);
  let x = cx - total / 2;
  // highlight behind parts marked hl
  let hx = x, hlX = 0, hlW = 0, hlSize = 0, hlColor = '#FF8A3D';
  for (const p of parts) {
    const w = measure(ctx, p.text, p);
    if (p.hl) { hlX = hx; hlW = w; hlSize = p.size; hlColor = p.hlColor || '#FF8A3D'; }
    hx += w;
  }
  if (hlW > 0 && progress > 0) {
    ctx.save(); ctx.globalAlpha *= alpha;
    const pad = hlSize * 0.14, hh = hlSize * 0.92, yy = y - hlSize * 0.78;
    rr(ctx, hlX - pad, yy, (hlW + pad * 2) * clamp(progress), hh, hlSize * 0.2);
    ctx.fillStyle = rgba(hlColor, 0.28); ctx.fill();
    ctx.restore();
  }
  for (const p of parts) {
    const w = text(ctx, p.text, x, y + (p.dy || 0), {
      size: p.size, weight: p.weight || 600, family: p.family || 'Inter', style: p.style || 'normal',
      color: p.color || C.ink, alpha, tracking: p.tracking ?? tracking,
    });
    x += w;
  }
  return total;
}

function keyCap(ctx, x, y, label, w = 64, h = 64, active = false, dark = false) {
  fillRR(ctx, x, y, w, h, 14, active ? C.coral : (dark ? '#2B2036' : '#FFFFFF'));
  strokeRR(ctx, x, y, w, h, 14, active ? C.coral : (dark ? '#3C2E4A' : '#E5D8C9'), 2);
  text(ctx, label, x + w / 2, y + h / 2 + 1, { size: 22, weight: 650, color: active ? '#fff' : (dark ? '#F7F1FF' : C.ink), align: 'center', baseline: 'middle', family: 'Inter' });
}
function pill(ctx, x, y, w, h, fill, stroke) { fillRR(ctx, x, y, w, h, h / 2, fill); if (stroke) strokeRR(ctx, x, y, w, h, h / 2, stroke, 2); }

// Simple arrow glyph drawn from strokes
function arrow(ctx, x, y, size, color = C.ink, angle = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.strokeStyle = color; ctx.lineWidth = Math.max(2, size * 0.13); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-size * 0.45, 0); ctx.lineTo(size * 0.45, 0); ctx.moveTo(size * 0.12, -size * 0.32); ctx.lineTo(size * 0.45, 0); ctx.lineTo(size * 0.12, size * 0.32); ctx.stroke();
  ctx.restore();
}
function check(ctx, cx, cy, r, color = C.sage, bg = null) {
  if (bg) circle(ctx, cx, cy, r, bg);
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(cx - r * 0.42, cy + r * 0.02); ctx.lineTo(cx - r * 0.1, cy + r * 0.34); ctx.lineTo(cx + r * 0.48, cy - r * 0.32); ctx.stroke(); ctx.restore();
}
function initialAvatar(ctx, cx, cy, r, name, bg, fg = '#fff') {
  circle(ctx, cx, cy, r, bg);
  const parts = name.split(' ').filter(Boolean), ini = (parts[0][0] || '') + (parts[1] ? parts[1][0] : '');
  text(ctx, ini.toUpperCase(), cx, cy + 1, { size: r * 0.85, weight: 750, color: fg, align: 'center', baseline: 'middle' });
}
