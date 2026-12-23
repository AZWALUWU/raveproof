'use strict';

const THEMES = {
  light: { label: 'Light', bg: '#FFFBF5', card: '#FFFFFF', ink: '#1B1425', muted: '#7A6D7D', line: '#E9DCCB', sub: '#CDBFAF' },
  midnight: { label: 'Midnight', bg: '#1C142B', card: '#271C3B', ink: '#F7F1FF', muted: '#B3A6C7', line: '#3C2E57', sub: '#6F5E91' },
  editorial: { label: 'Editorial', bg: '#F1EADC', card: '#FBF7EF', ink: '#2A2119', muted: '#7A6A5A', line: '#DCCFBD', sub: '#C6B49E' },
  sunset: { label: 'Sunset', bg: '#FF8555', card: '#FFF3E4', ink: '#2A1633', muted: '#8F4A45', line: '#F2C5A6', sub: '#E59A78' },
};
const ACCENTS = ['#FF5A5A', '#FF8A3D', '#3F6B5A', '#6C4AB6', '#D49A2A'];
function contrastInk(hex) {
  const [r, g, b] = hexRgb(hex).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) > 0.48 ? '#1B1425' : '#FFFFFF';
}
function mixTheme(a, b, u) {
  const out = {};
  for (const key of ['bg', 'card', 'ink', 'muted', 'line', 'sub']) out[key] = mix(a[key], b[key], u);
  out.label = u > 0.5 ? b.label : a.label;
  return out;
}

function themeCard(ctx, x, y, w, h, key, selected) {
  const th = THEMES[key];
  fillRR(ctx, x, y, w, h, 18, th.bg);
  strokeRR(ctx, x, y, w, h, 18, selected ? C.coral : '#D9CCBC', selected ? 3.2 : 1.6);
  if (key === 'sunset') { circle(ctx, x + w - 34, y + 40, 22, 'rgba(255,220,150,.55)'); }
  text(ctx, 'Aa', x + 16, y + 43, { size: 29, weight: 600, family: 'Fraunces', color: th.ink, tracking: -0.5 });
  fillRR(ctx, x + w - 68, y + 26, 34, 5, 2.5, rgba(th.ink, 0.35));
  fillRR(ctx, x + w - 58, y + 37, 24, 5, 2.5, rgba(th.ink, 0.2));
  text(ctx, th.label, x + 16, y + h - 15, { size: 18.5, weight: 650, color: th.ink });
  if (selected) {
    circle(ctx, x + w - 18, y + 18, 11, C.coral);
    check(ctx, x + w - 18, y + 18, 7, '#fff');
  }
}

const PREVIEW_QUOTES = [
  ['We came for date night and left with a shelf of mugs we actually use.', 'Dina Kartika', 'Studio regular'],
  ['My partner and I made our wedding favours in one Saturday workshop.', 'Anindya Kirana', 'Bride-to-be'],
  ['Booked a team offsite — everyone was genuinely sad to leave.', 'Reza Pahlevi', 'Team offsite'],
];

function shotEditor(ctx, t, u, dur) {
  drawCreamBg(ctx, t);
  const clickMid = 1.25, clickEd = 2.7, clickAcc = 4.2;
  const kMid = smooth(seg(u, clickMid, clickMid + 0.42));
  const kEd = smooth(seg(u, clickEd, clickEd + 0.42));
  const accK = smooth(seg(u, clickAcc, clickAcc + 0.36));
  let th = mixTheme(THEMES.light, THEMES.midnight, kMid);
  th = mixTheme(th, THEMES.editorial, kEd);
  const accent = mix(ACCENTS[0], ACCENTS[2], accK);
  const accentIdx = u >= clickAcc ? 2 : 0;
  const activeTheme = u >= clickEd ? 'editorial' : (u >= clickMid ? 'midnight' : 'light');
  const s = lerp(0.9, 1, easeOut(seg(u, 0, 0.55))) + 0.016 * easeInOut(seg(u, 0.6, 5.7));
  const wx = 200, wy = 130, ww = 1520, wh = 830, sw = 420;

  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
  shadowed(ctx, 'rgba(74,42,20,.2)', 60, 28, () => fillRR(ctx, wx, wy, ww, wh, 30, '#FFFCF8'));
  ctx.save(); rr(ctx, wx, wy, ww, wh, 30); ctx.clip();
  ctx.fillStyle = '#FFFCF8'; ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = '#F2EADD'; ctx.fillRect(wx + sw, wy, ww - sw, wh);
  ctx.restore();
  strokeRR(ctx, wx, wy, ww, wh, 30, '#E8DACB', 2);
  ctx.strokeStyle = '#EFE4D8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx + sw, wy + 26); ctx.lineTo(wx + sw, wy + wh - 26); ctx.stroke();

  // left controls
  text(ctx, 'WALL DESIGN', 244, 196, { size: 18, weight: 750, color: C.muted, tracking: 2.4 });
  text(ctx, 'Make it yours.', 244, 252, { size: 46, weight: 600, family: 'Fraunces', color: C.ink, tracking: -0.8 });
  text(ctx, 'Four themes. One accent colour. Zero CSS.', 244, 288, { size: 19.5, weight: 500, color: C.muted });
  text(ctx, 'THEME', 244, 338, { size: 16.5, weight: 750, color: C.muted, tracking: 2 });
  themeCard(ctx, 244, 350, 168, 104, 'light', activeTheme === 'light');
  themeCard(ctx, 428, 350, 168, 104, 'midnight', activeTheme === 'midnight');
  themeCard(ctx, 244, 466, 168, 104, 'editorial', activeTheme === 'editorial');
  themeCard(ctx, 428, 466, 168, 104, 'sunset', false);

  text(ctx, 'ACCENT', 244, 630, { size: 16.5, weight: 750, color: C.muted, tracking: 2 });
  ACCENTS.forEach((col, i) => {
    const cx = 262 + i * 54, cy = 678;
    if (i === accentIdx) { circle(ctx, cx, cy, 25, rgba(col, 0.2)); }
    circle(ctx, cx, cy, 18, col);
    if (i === accentIdx) check(ctx, cx, cy, 9, contrastInk(col));
  });
  text(ctx, 'TYPE PAIRING', 244, 758, { size: 16.5, weight: 750, color: C.muted, tracking: 2 });
  fillRR(ctx, 244, 776, 286, 54, 18, '#FFFDFA'); strokeRR(ctx, 244, 776, 286, 54, 18, '#E6D8C9', 1.6);
  text(ctx, 'Fraunces', 264, 811, { size: 22, weight: 600, family: 'Fraunces', color: C.ink });
  text(ctx, '+ Inter', 364, 810, { size: 20, weight: 600, color: C.muted });
  text(ctx, 'Included on Pro and Agency.', 244, 892, { size: 18, weight: 500, color: C.muted });

  // live preview area
  text(ctx, 'LIVE PREVIEW', 668, 186, { size: 17.5, weight: 750, color: C.muted, tracking: 2.2 });
  const cx = 1170, px = 740, py = 212, pw = 860, ph = 660;
  shadowed(ctx, 'rgba(60,35,18,.18)', 46, 22, () => fillRR(ctx, px, py, pw, ph, 28, th.bg));
  ctx.save(); rr(ctx, px, py, pw, ph, 28); ctx.clip();
  ctx.fillStyle = th.bg; ctx.fillRect(px, py, pw, ph);
  ctx.restore();
  strokeRR(ctx, px, py, pw, ph, 28, th.line, 2);

  drawMark(ctx, px + 52, py + 48, 28);
  text(ctx, 'Fern & Field', px + 74, py + 56, { size: 21, weight: 660, color: th.ink });
  text(ctx, THEMES[activeTheme].label.toUpperCase(), px + pw - 34, py + 54, { size: 16.5, weight: 720, color: th.muted, tracking: 2.2, align: 'right' });
  text(ctx, 'Kind words from', cx, py + 146, { size: 53, weight: 600, family: 'Fraunces', color: th.ink, align: 'center', tracking: -0.6 });
  text(ctx, 'our studio table', cx, py + 204, { size: 53, weight: 600, family: 'Fraunces', color: th.ink, align: 'center', tracking: -0.6 });
  text(ctx, 'Real notes from our studio table.', cx, py + 242, { size: 20.5, weight: 500, color: th.muted, align: 'center' });

  PREVIEW_QUOTES.forEach(([quote, name, role], i) => {
    const tx = px + 30 + i * 275, ty = py + 270, tw = 250, thh = 248;
    fillRR(ctx, tx, ty, tw, thh, 16, th.card);
    strokeRR(ctx, tx, ty, tw, thh, 16, th.line, 1.4);
    for (let sIdx = 0; sIdx < 5; sIdx++) drawStar(ctx, tx + 30 + sIdx * 17, ty + 30, 7, '#E5A52F');
    const lines = wrapLines(ctx, quote, 212, { size: 18.5, weight: 510 });
    lines.slice(0, 4).forEach((line, li) => text(ctx, line, tx + 18, ty + 68 + li * 27, { size: 18.5, weight: 510, color: th.ink }));
    circle(ctx, tx + 36, ty + 206, 16, accent);
    const init = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
    text(ctx, init, tx + 36, ty + 207, { size: 13, weight: 750, color: contrastInk(accent), align: 'center', baseline: 'middle' });
    text(ctx, name, tx + 60, ty + 203, { size: 17, weight: 680, color: th.ink });
    text(ctx, role, tx + 60, ty + 225, { size: 14.5, weight: 520, color: th.muted });
  });
  // CTA
  const ctaW = 268, ctaX = cx - ctaW / 2, ctaY = py + 552, ctaH = 50;
  fillRR(ctx, ctaX, ctaY, ctaW, ctaH, 25, accent);
  text(ctx, 'Book a pottery class', cx - 10, ctaY + 33, { size: 20.5, weight: 690, color: contrastInk(accent), align: 'center' });
  arrow(ctx, ctaX + ctaW - 34, ctaY + 25, 15, contrastInk(accent));

  // cursor
  const cur = cursorAt([[0, 420, 862], [0.35, 420, 862], [1.04, 512, 402], [1.65, 512, 402], [2.42, 328, 518], [3.15, 328, 518], [3.9, 370, 678], [4.65, 370, 678], [5.25, 520, 800]], u);
  const press = pressAt(u, [clickMid, clickEd, clickAcc]);
  drawClick(ctx, 512, 402, clickAge(u, [clickMid]), C.coral);
  drawClick(ctx, 328, 518, clickAge(u, [clickEd]), C.coral);
  drawClick(ctx, 370, 678, clickAge(u, [clickAcc]), C.sage);
  drawCursor(ctx, cur.x, cur.y, press, 1.35);
  ctx.restore();
}

const EMBED_QUOTES = [
  ['Our wedding favours started as a Saturday workshop — and became the thing guests kept talking about.', 'Anindya Kirana', 'Bride-to-be', '#D9775A'],
  ['The glaze session was the highlight of our month. Already booked again.', 'Bagas Wicaksono', 'Studio regular', '#5B7FA6'],
  ['Booked a team offsite — everyone was genuinely sad to leave. Best Friday in ages.', 'Sinta Maharani', 'Team offsite', '#4F8C75'],
];

function shotEmbed(ctx, t, u, dur) {
  drawCreamBg(ctx, t);
  const copyClick = 1.15;
  const copied = smooth(seg(u, copyClick + 0.05, copyClick + 0.35));
  const s = lerp(0.9, 1, easeOut(seg(u, 0, 0.5))) + 0.03 * easeInOut(seg(u, 2.6, 5.4));
  const bx = 300, by = 180, bw = 1320, bh = 820;

  ctx.save(); ctx.translate(W / 2, H / 2 + 20); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2 - 20);

  // browser window
  shadowed(ctx, 'rgba(74,42,20,.2)', 56, 26, () => fillRR(ctx, bx, by, bw, bh, 26, '#FFFFFF'));
  ctx.save(); rr(ctx, bx, by, bw, bh, 26); ctx.clip();
  ctx.fillStyle = '#FFFDF9'; ctx.fillRect(bx, by, bw, bh);
  // chrome
  ctx.fillStyle = '#F4EEE6'; ctx.fillRect(bx, by, bw, 58);
  ctx.fillStyle = '#E9DDD0'; ctx.fillRect(bx, by + 57, bw, 1.5);
  circle(ctx, bx + 32, by + 29, 7, '#F28B82'); circle(ctx, bx + 55, by + 29, 7, '#F6BF62'); circle(ctx, bx + 78, by + 29, 7, '#82B99B');
  fillRR(ctx, bx + 470, by + 15, 380, 29, 14.5, '#FFFDF9'); strokeRR(ctx, bx + 470, by + 15, 380, 29, 14.5, '#E5D8CA', 1.3);
  text(ctx, 'fernandfield.example', bx + 660, by + 36, { size: 17.5, weight: 560, color: C.muted, align: 'center' });

  // storefront header
  const cx0 = bx + 48, cx1 = bx + bw - 48;
  drawMark(ctx, cx0 + 14, by + 100, 28);
  text(ctx, 'Fern & Field', cx0 + 36, by + 109, { size: 28, weight: 600, family: 'Fraunces', color: C.ink, tracking: -0.4 });
  text(ctx, 'Shop     Classes     Journal     Cart (0)', cx1, by + 108, { size: 19, weight: 550, color: C.muted, align: 'right' });

  // hero
  const hy = by + 146;
  text(ctx, 'POTTERY STUDIO · EST. 2019', cx0, hy + 20, { size: 16.5, weight: 720, color: '#B0644A', tracking: 2.4 });
  const madeW = text(ctx, 'Made slowly,', cx0, hy + 88, { size: 60, weight: 580, family: 'Fraunces', color: C.ink, tracking: -1.2 });
  text(ctx, 'by hand.', cx0 + madeW + 12, hy + 88, { size: 64, weight: 520, family: 'Fraunces', style: 'italic', color: '#B0644A', tracking: -1 });
  text(ctx, 'Small-batch ceramics from our studio table.', cx0, hy + 130, { size: 22.5, weight: 500, color: C.muted });
  text(ctx, 'Book a wheel-throwing session or a Friday night class.', cx0, hy + 160, { size: 22.5, weight: 500, color: C.muted });
  fillRR(ctx, cx0, hy + 184, 196, 48, 24, C.ink);
  text(ctx, 'Book a class', cx0 + 82, hy + 215, { size: 20, weight: 660, color: '#fff', align: 'center' });
  arrow(ctx, cx0 + 170, hy + 208, 15, '#fff');
  // ceramic still-life on the right
  ctx.save();
  ctx.fillStyle = 'rgba(176,100,74,.12)'; ctx.beginPath(); ctx.ellipse(cx1 - 190, hy + 208, 235, 22, 0, 0, Math.PI * 2); ctx.fill();
  // shelf
  fillRR(ctx, cx1 - 430, hy + 188, 430, 10, 5, '#D8B596');
  // vase 1 (tall)
  const v1 = ctx.createLinearGradient(cx1 - 372, 0, cx1 - 290, 0); v1.addColorStop(0, '#D9A07A'); v1.addColorStop(0.6, '#C4825A'); v1.addColorStop(1, '#A96844');
  ctx.fillStyle = v1; ctx.beginPath(); ctx.moveTo(cx1 - 350, hy + 186); ctx.bezierCurveTo(cx1 - 384, hy + 128, cx1 - 326, hy + 102, cx1 - 338, hy + 46); ctx.lineTo(cx1 - 306, hy + 46); ctx.bezierCurveTo(cx1 - 318, hy + 102, cx1 - 260, hy + 128, cx1 - 294, hy + 186); ctx.closePath(); ctx.fill();
  fillRR(ctx, cx1 - 342, hy + 40, 42, 10, 5, '#B4714E');
  // bowl 2
  const v2 = ctx.createLinearGradient(cx1 - 250, 0, cx1 - 130, 0); v2.addColorStop(0, '#E9D3B6'); v2.addColorStop(1, '#BFA27E');
  ctx.fillStyle = v2; ctx.beginPath(); ctx.moveTo(cx1 - 266, hy + 128); ctx.bezierCurveTo(cx1 - 260, hy + 190, cx1 - 124, hy + 190, cx1 - 118, hy + 128); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#F2E3CC'; ctx.beginPath(); ctx.ellipse(cx1 - 192, hy + 128, 74, 13, 0, 0, Math.PI * 2); ctx.fill();
  // cup 3
  const v3 = ctx.createLinearGradient(cx1 - 86, 0, cx1 - 8, 0); v3.addColorStop(0, '#6D8B79'); v3.addColorStop(1, '#3F6B5A');
  fillRR(ctx, cx1 - 88, hy + 118, 74, 68, 15, v3);
  ctx.strokeStyle = '#3F6B5A'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx1 - 6, hy + 150, 20, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  ctx.fillStyle = '#E8F0EA'; ctx.beginPath(); ctx.ellipse(cx1 - 51, hy + 120, 35, 8, 0, 0, Math.PI * 2); ctx.fill();
  // fern sprig
  ctx.strokeStyle = '#7B9A6B'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx1 - 92, hy + 120); ctx.quadraticCurveTo(cx1 - 118, hy + 52, cx1 - 152, hy + 18); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const lx = cx1 - 100 - i * 10, ly = hy + 96 - i * 16;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(-0.7 - i * 0.2 + (i % 2) * 1.1); ctx.fillStyle = '#86A675'; ctx.beginPath(); ctx.ellipse(0, 0, 19, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  ctx.restore();

  // divider + reviews header
  ctx.fillStyle = '#EADFD2'; ctx.fillRect(cx0, by + 474, cx1 - cx0, 1.5);
  text(ctx, 'Kind words from our studio table', cx0, by + 516, { size: 28, weight: 560, family: 'Fraunces', color: C.ink });
  const liveA = smooth(seg(u, copyClick + 0.15, copyClick + 0.5));
  if (liveA > 0) {
    ctx.save(); ctx.globalAlpha = liveA;
    circle(ctx, cx1 - 206, by + 507, 5, C.sage);
    text(ctx, 'Live Raveproof widget · Shadow DOM', cx1, by + 513, { size: 16.5, weight: 620, color: C.sage, align: 'right' });
    ctx.restore();
  } else {
    text(ctx, 'Paste one script — this is where it renders', cx1, by + 513, { size: 16.5, weight: 540, color: C.muted, align: 'right' });
  }

  // review cards (staggered in after copy)
  const cardW = 389, cardH = 262, cardY = by + 544, gap = 28;
  EMBED_QUOTES.forEach(([quote, name, role, hue], i) => {
    const a = smooth(seg(u, copyClick + 0.16 + i * 0.13, copyClick + 0.62 + i * 0.13));
    const x = cx0 + i * (cardW + gap), y = cardY + lerp(26, 0, easeOut(seg(u, copyClick + 0.16 + i * 0.13, copyClick + 0.72 + i * 0.13)));
    if (a <= 0) {
      ctx.save(); ctx.globalAlpha = 0.55;
      ctx.setLineDash([8, 8]); strokeRR(ctx, x, cardY, cardW, cardH, 18, '#D7C8B8', 2); ctx.setLineDash([]);
      ctx.restore();
      return;
    }
    ctx.save(); ctx.globalAlpha = a; ctx.translate(0, lerp(14, 0, a));
    fillRR(ctx, x, y, cardW, cardH, 18, '#FFFFFF'); strokeRR(ctx, x, y, cardW, cardH, 18, i === 0 ? '#E7B7A4' : '#E8DBCB', i === 0 ? 1.8 : 1.4);
    for (let sIdx = 0; sIdx < 5; sIdx++) drawStar(ctx, x + 32 + sIdx * 21, y + 32, 8, '#E8A526');
    const lines = wrapLines(ctx, quote, 340, { size: 20, weight: 505 });
    lines.slice(0, 4).forEach((line, li) => text(ctx, line, x + 22, y + 74 + li * 29, { size: 20, weight: 505, color: C.ink }));
    initialAvatar(ctx, x + 42, y + 220, 18, name, hue);
    text(ctx, name, x + 70, y + 216, { size: 18.5, weight: 680, color: C.ink });
    text(ctx, role, x + 70, y + 238, { size: 15.5, weight: 520, color: C.muted });
    ctx.restore();
  });
  ctx.restore(); // clip

  // snippet bar floating over browser top
  const sx = 470, sy = 84, sw = 980, sh = 112;
  shadowed(ctx, 'rgba(50,25,12,.22)', 34, 14, () => fillRR(ctx, sx, sy, sw, sh, 22, '#1E1528'));
  strokeRR(ctx, sx, sy, sw, sh, 22, '#3B2C4C', 1.6);
  text(ctx, '</>', sx + 34, sy + 52, { size: 24, weight: 700, color: '#FF8A6B', tracking: -1 });
  text(ctx, '<div data-raveproof="fern-and-field"></div>', sx + 92, sy + 48, { size: 22, weight: 560, color: '#FFF6EE', tracking: -0.2 });
  text(ctx, '<script src="https://raveproof.app-test2.workers.dev/embed.js" async></script>', sx + 92, sy + 80, { size: 15.5, weight: 500, color: 'rgba(255,246,238,.56)' });
  // copy button
  const cbx = sx + sw - 78, cby = sy + 29, cbSize = 54;
  const press = pressAt(u, [copyClick]);
  ctx.save(); ctx.translate(cbx + cbSize / 2, cby + cbSize / 2); ctx.scale(1 - press * 0.08, 1 - press * 0.08); ctx.translate(-(cbx + cbSize / 2), -(cby + cbSize / 2));
  fillRR(ctx, cbx, cby, cbSize, cbSize, 17, mix('#3A2A4E', '#3F6B5A', copied));
  if (copied < 0.5) {
    strokeRR(ctx, cbx + 16, cby + 14, 14, 18, 4, '#FFF6EE', 2.2); strokeRR(ctx, cbx + 24, cby + 22, 14, 18, 4, '#FFF6EE', 2.2);
  } else check(ctx, cbx + 27, cby + 27, 14, '#fff');
  ctx.restore();
  drawClick(ctx, cbx + 27, cby + 27, clickAge(u, [copyClick]), '#FFB48A');

  // floating copied toast above snippet
  const ta = pulse(u, copyClick + 0.12, copyClick + 1.75, 0.22, 0.3);
  if (ta > 0) {
    const ty = 34 + (1 - easeOut(seg(u, copyClick + 0.12, copyClick + 0.42))) * 12;
    ctx.save(); ctx.globalAlpha = ta;
    fillRR(ctx, 856, ty, 208, 42, 21, '#FFFDF9'); strokeRR(ctx, 856, ty, 208, 42, 21, '#D8E7DE', 1.6);
    check(ctx, 884, ty + 21, 10, '#fff', C.sage);
    text(ctx, 'Snippet copied', 904, ty + 28, { size: 19.5, weight: 640, color: '#2F5949' });
    ctx.restore();
  }

  // cursor
  const cur = cursorAt([[0, 1530, 935], [0.3, 1530, 935], [0.92, cbx + 27, cby + 27], [1.6, cbx + 27, cby + 27], [2.05, 1250, 360], [6.4, 1250, 360]], u);
  drawCursor(ctx, cur.x, cur.y, press, 1.5);
  ctx.restore();
}
