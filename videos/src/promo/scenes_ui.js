'use strict';

const FORM_QUOTE = 'Our wedding favours started as a Saturday workshop — and became the thing guests kept talking about.';
const FORM_T0 = 7.35, INBOX_T0 = 15.6;

function clipText(ctx, str, maxW, o) {
  if (measure(ctx, str, o) <= maxW) return str;
  let s = str;
  while (s.length > 1 && measure(ctx, s + '…', o) > maxW) s = s.slice(0, -1);
  return s.trimEnd() + '…';
}

function drawSidebar(ctx, x, y, w, h, activeName = 'Inbox') {
  // dark plum column
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#251630'); g.addColorStop(1, '#1A1024');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  drawMark(ctx, x + 38, y + 48, 36, false);
  text(ctx, 'Raveproof', x + 64, y + 57, { size: 24, weight: 770, color: '#FFF8F0', tracking: -0.8 });
  // workspace pill
  fillRR(ctx, x + 20, y + 82, w - 40, 54, 16, 'rgba(255,255,255,.065)');
  strokeRR(ctx, x + 20, y + 82, w - 40, 54, 16, 'rgba(255,255,255,.09)', 1.5);
  circle(ctx, x + 43, y + 109, 15, 'rgba(255,61,110,.9)');
  text(ctx, 'H', x + 43, y + 110, { size: 16, weight: 750, color: '#fff', align: 'center', baseline: 'middle' });
  text(ctx, 'Halcyon Studio', x + 66, y + 114, { size: 18.5, weight: 650, color: '#F7EEF9' });
  fillRR(ctx, x + w - 82, y + 99, 46, 21, 8, 'rgba(255,138,61,.22)');
  text(ctx, 'DEMO', x + w - 59, y + 110, { size: 12.5, weight: 750, color: '#FFB37D', align: 'center', baseline: 'middle', tracking: 1 });
  // nav
  const navs = [['Inbox', 'inbox'], ['Walls', 'walls'], ['Forms', 'forms'], ['Analytics', 'chart'], ['Settings', 'gear']];
  navs.forEach(([label, kind], i) => {
    const cy = y + 178 + i * 54, active = label === activeName;
    if (active) fillRR(ctx, x + 16, cy - 23, w - 32, 46, 14, 'rgba(255,61,110,.2)');
    const col = active ? '#FF879F' : 'rgba(255,246,236,.55)';
    drawNavIcon(ctx, kind, x + 42, cy, col);
    text(ctx, label, x + 68, cy + 8, { size: 22, weight: active ? 680 : 540, color: active ? '#FFF8F0' : 'rgba(255,246,236,.68)' });
  });
  text(ctx, 'Demo workspace · resets in 48h', x + 26, y + h - 34, { size: 16.5, weight: 500, color: 'rgba(255,246,236,.42)' });
}

function drawNavIcon(ctx, kind, cx, cy, col) {
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'inbox') {
    ctx.beginPath(); ctx.moveTo(cx - 10, cy - 9); ctx.lineTo(cx + 10, cy - 9); ctx.lineTo(cx + 12, cy + 4); ctx.lineTo(cx + 6, cy + 4); ctx.quadraticCurveTo(cx + 4, cy + 9, cx, cy + 9); ctx.quadraticCurveTo(cx - 4, cy + 9, cx - 6, cy + 4); ctx.lineTo(cx - 12, cy + 4); ctx.closePath(); ctx.stroke();
  } else if (kind === 'walls') {
    rr(ctx, cx - 10, cy - 10, 8.5, 8.5, 2); ctx.stroke(); rr(ctx, cx + 1.5, cy - 10, 8.5, 8.5, 2); ctx.stroke(); rr(ctx, cx - 10, cy + 1.5, 8.5, 8.5, 2); ctx.stroke(); rr(ctx, cx + 1.5, cy + 1.5, 8.5, 8.5, 2); ctx.stroke();
  } else if (kind === 'forms') {
    rr(ctx, cx - 10, cy - 11, 20, 22, 4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - 5, cy - 4); ctx.lineTo(cx + 5, cy - 4); ctx.moveTo(cx - 5, cy + 2); ctx.lineTo(cx + 5, cy + 2); ctx.moveTo(cx - 5, cy + 8); ctx.lineTo(cx + 1, cy + 8); ctx.stroke();
  } else if (kind === 'chart') {
    fillRR(ctx, cx - 10, cy + 1, 5, 10, 2, col); fillRR(ctx, cx - 2.5, cy - 6, 5, 17, 2, col); fillRR(ctx, cx + 5, cy - 11, 5, 22, 2, col);
  } else {
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function shotForm(ctx, t, u, dur) {
  drawCreamBg(ctx, t);
  const s = lerp(0.86, 1, easeOut(seg(u, 0, 0.55))) + 0.03 * easeInOut(seg(u, 0, 5.8));
  const card = { x: 400, y: 135, w: 1120, h: 790 };
  const starClick = 1.82, submitClick = 5.3, typingStart = 2.0, cps = 33.5;
  const starDone = u >= starClick, starPop = starDone ? 1 + 0.34 * Math.sin(Math.PI * clamp((u - starClick) / 0.3)) : 1;
  const success = smooth(seg(u, submitClick + 0.16, submitClick + 0.46));

  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
  shadowed(ctx, 'rgba(74,42,20,.2)', 60, 28, () => fillRR(ctx, card.x, card.y, card.w, card.h, 38, '#FFFCF8'));
  strokeRR(ctx, card.x, card.y, card.w, card.h, 38, '#EADBCB', 2);

  // header
  drawMark(ctx, 506, 198, 38);
  text(ctx, 'RAVEPROOF FORM', 536, 205, { size: 19.5, weight: 760, color: C.muted, tracking: 2.6 });
  text(ctx, 'Tell us what you loved.', 472, 286, { size: 46, weight: 600, family: 'Fraunces', color: C.ink, tracking: -0.8 });

  // stars
  for (let i = 0; i < 5; i++) {
    const cx = 1214 + i * 48, cy = 268, r = 19;
    if (i < 4 || starDone) drawStar(ctx, cx, cy, i === 4 ? r * starPop : r, C.gold);
    else drawStar(ctx, cx, cy, r, null, '#C8B8A8');
  }

  // fields
  const drawField = (x, y, w, h, label, value, accent = false) => {
    fillRR(ctx, x, y, w, h, 18, '#FFFDFA');
    strokeRR(ctx, x, y, w, h, 18, accent ? '#E7B9A8' : '#E6D8C9', 1.8);
    text(ctx, label, x + 24, y + 28, { size: 16.5, weight: 700, color: C.muted, tracking: 1.6 });
    text(ctx, value, x + 24, y + 62, { size: 25, weight: 600, color: C.ink });
  };
  drawField(472, 320, 468, 82, 'NAME', 'Anindya Kirana');
  drawField(980, 320, 468, 82, 'ROLE OR COMPANY', 'Bride-to-be');

  // quote box
  fillRR(ctx, 472, 428, 976, 246, 22, '#FFFDFA');
  strokeRR(ctx, 472, 428, 976, 246, 22, success > 0 ? mix('#E6D8C9', '#9CC4B3', success) : '#E6D8C9', 1.8);
  text(ctx, 'YOUR TESTIMONIAL', 498, 462, { size: 16.5, weight: 700, color: C.muted, tracking: 1.6 });
  const n = Math.floor(clamp((u - typingStart) * cps, 0, FORM_QUOTE.length));
  const typed = FORM_QUOTE.slice(0, n);
  const wrapped = wrapLines(ctx, typed, 920, { size: 28, weight: 510 });
  let lastLineW = 0, lastLine = '';
  wrapped.slice(0, 3).forEach((line, i) => {
    text(ctx, line, 498, 514 + i * 44, { size: 28, weight: 510, color: C.ink });
    lastLine = line;
  });
  if (lastLine) lastLineW = measure(ctx, lastLine, { size: 28, weight: 510 });
  if (u > typingStart - 0.1 && success < 0.5) {
    const blink = u < typingStart || n < FORM_QUOTE.length ? 1 : (Math.floor(t * 2.4) % 2 === 0 ? 1 : 0.25);
    ctx.save(); ctx.globalAlpha = blink;
    const cx = 498 + lastLineW + 5, cy = 514 + Math.max(0, Math.min(2, wrapped.length - 1)) * 44 - 25;
    fillRR(ctx, cx, cy, 3, 30, 1.5, C.coral);
    ctx.restore();
  }
  text(ctx, `${n} / 600`, 1422, 650, { size: 17, weight: 600, color: C.muted, align: 'right' });

  // submit button
  const bx = 472, by = 708, bw = 336, bh = 78, bcx = bx + bw / 2, bcy = by + bh / 2;
  const press = pressAt(u, [submitClick]);
  ctx.save(); ctx.translate(bcx, bcy); ctx.scale(1 - press * 0.045, 1 - press * 0.045); ctx.translate(-bcx, -bcy);
  ctx.save(); ctx.globalAlpha = 1 - success;
  const bg = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  bg.addColorStop(0, '#FF3D6E'); bg.addColorStop(1, '#FF8A3D');
  fillRR(ctx, bx, by, bw, bh, 39, bg);
  text(ctx, 'Send my testimonial', bx + 44, by + 49, { size: 25, weight: 680, color: '#fff' });
  arrow(ctx, bx + bw - 44, by + 43, 20, '#fff');
  ctx.restore();
  if (success > 0) {
    ctx.save(); ctx.globalAlpha = success;
    fillRR(ctx, bx, by, bw, bh, 39, C.sage);
    check(ctx, bx + 46, by + 43, 16, '#fff');
    text(ctx, 'Sent for review', bx + 74, by + 50, { size: 25, weight: 680, color: '#fff' });
    ctx.restore();
  }
  ctx.restore();
  text(ctx, 'Powered by Raveproof', 472, 862, { size: 19, weight: 550, color: C.muted });
  text(ctx, 'One link · no account needed', 1448, 862, { size: 19, weight: 550, color: C.muted, align: 'right' });

  // success rays
  if (u > submitClick + 0.05) {
    const k = clamp((u - submitClick - 0.05) / 0.55), a = (1 - k) * 0.8;
    if (a > 0) {
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.orange; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI * 0.95 + i * (Math.PI * 0.9 / 9), r1 = 68 + k * 44, r2 = r1 + 16 + k * 10;
        // rays around the button's right end, like a small pop
        const ox = bx + bw - 10, oy = bcy - 16;
        ctx.beginPath(); ctx.moveTo(ox + Math.cos(ang) * r1, oy + Math.sin(ang) * r1); ctx.lineTo(ox + Math.cos(ang) * r2, oy + Math.sin(ang) * r2); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // cursor
  const cur = cursorAt([[0.4, 1555, 842], [1.58, 1402, 268], [2.15, 1402, 268], [4.72, 640, 746], [5.7, 640, 746], [6.15, 780, 790]], u);
  const curPress = pressAt(u, [starClick, submitClick]);
  drawClick(ctx, 1402, 268, clickAge(u, [starClick]), C.gold);
  drawClick(ctx, 640, 746, clickAge(u, [submitClick]), C.sage);
  drawCursor(ctx, cur.x, cur.y, curPress, 1.55);
  ctx.restore();

  // toast above bottom edge
  const ta = smooth(seg(u, submitClick + 0.22, submitClick + 0.5));
  if (ta > 0) {
    const ty = 1002 + lerp(26, 0, easeOut(seg(u, submitClick + 0.22, submitClick + 0.6)));
    ctx.save(); ctx.globalAlpha = ta;
    shadowed(ctx, 'rgba(50,30,15,.16)', 26, 10, () => fillRR(ctx, 744, ty, 432, 58, 29, '#FFFFFF'));
    strokeRR(ctx, 744, ty, 432, 58, 29, '#DDEBE3', 2);
    check(ctx, 780, ty + 29, 15, '#fff', C.sage);
    text(ctx, 'Thank you — sent for review', 810, ty + 36, { size: 23.5, weight: 620, color: C.ink });
    ctx.restore();
  }
}

function statusChip(ctx, cx, cy, status, alpha = 1) {
  if (alpha <= 0) return;
  const styles = {
    pending: ['#FCF0DC', '#E8A526', '#8C5B0B', 'Pending'],
    approved: ['#E9F4EE', '#3F6B5A', '#2F5949', 'Approved'],
    hidden: ['#F0EAE3', '#9D90A5', '#6F6378', 'Hidden'],
  };
  const [bg, dot, fg, label] = styles[status];
  const w = 130, h = 36;
  ctx.save(); ctx.globalAlpha *= alpha;
  fillRR(ctx, cx - w / 2, cy - h / 2, w, h, h / 2, bg);
  circle(ctx, cx - w / 2 + 21, cy, 5, dot);
  text(ctx, label, cx - w / 2 + 34, cy + 7, { size: 20, weight: 650, color: fg });
  ctx.restore();
}

function tinySpokes(ctx, x, y, age, color) {
  if (age < 0) return;
  const k = age / 0.4, a = 1 - clamp(k);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a * 0.9; ctx.strokeStyle = color; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const ang = i * Math.PI / 4 + 0.2, r1 = 54 + k * 26, r2 = r1 + 13;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1); ctx.lineTo(x + Math.cos(ang) * r2, y + Math.sin(ang) * r2); ctx.stroke();
  }
  ctx.restore();
}

const INBOX_ROWS = [
  { name: 'Anindya Kirana', role: 'Bride-to-be', quote: 'Our wedding favours started as a Saturday workshop — and became the thing guests kept talking about.', initial: 'AK', hue: '#D9775A' },
  { name: 'Bagas Wicaksono', role: 'Studio regular', quote: 'The glaze session was the highlight of our month. Already booked again.', initial: 'BW', hue: '#5B7FA6' },
  { name: 'Kirana Larasati', role: 'Bride-to-be', quote: 'My partner and I made our wedding favours in one Saturday workshop.', initial: 'KL', hue: '#7B6AA8' },
  { name: 'Reza Pahlevi', role: 'Team offsite', quote: 'Booked a team offsite — everyone was genuinely sad to leave.', initial: 'RP', hue: '#4F8C75' },
];

function shotInbox(ctx, t, u, dur) {
  drawCreamBg(ctx, t);
  const approveClick = 1.25, featureClick = 2.65;
  const approved = smooth(seg(u, approveClick, approveClick + 0.32));
  const featured = smooth(seg(u, featureClick, featureClick + 0.28));
  const s = lerp(0.9, 1, easeOut(seg(u, 0, 0.52))) + 0.026 * easeInOut(seg(u, 0.6, 5.9));
  const wx = 220, wy = 140, ww = 1480, wh = 830, sw = 290;

  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
  shadowed(ctx, 'rgba(74,42,20,.2)', 60, 28, () => fillRR(ctx, wx, wy, ww, wh, 30, '#1F142A'));
  ctx.save(); rr(ctx, wx, wy, ww, wh, 30); ctx.clip();
  drawSidebar(ctx, wx, wy, sw, wh);
  ctx.fillStyle = '#FFFCF8'; ctx.fillRect(wx + sw, wy, ww - sw, wh);
  ctx.restore();
  strokeRR(ctx, wx, wy, ww, wh, 30, '#E8DACB', 2);

  const px = wx + sw + 42, top = wy;
  // header
  text(ctx, 'Inbox', px, top + 68, { size: 42, weight: 730, color: C.ink, tracking: -1.2 });
  text(ctx, 'Every word, one calm place.', px + 2, top + 104, { size: 22.5, weight: 500, color: C.muted });

  // approved toast pill (top right)
  const toastA = pulse(u, approveClick + 0.1, approveClick + 1.9, 0.25, 0.3);
  if (toastA > 0) {
    const ty = top + 46 - (1 - easeOut(seg(u, approveClick + 0.1, approveClick + 0.4))) * 12;
    ctx.save(); ctx.globalAlpha = toastA;
    fillRR(ctx, 1318, ty, 332, 46, 23, '#EAF4EE'); strokeRR(ctx, 1318, ty, 332, 46, 23, '#BFD9CB', 1.5);
    check(ctx, 1346, ty + 23, 12, '#fff', C.sage);
    text(ctx, 'Approved — live on your wall', 1370, ty + 30, { size: 20, weight: 640, color: '#2F5949' });
    ctx.restore();
  }

  // tabs
  const tabs = [
    { label: 'All 16', w: 116, active: true },
    { label: `Pending ${approved > 0.5 ? 2 : 3}`, w: 158, active: false },
    { label: `Approved ${approved > 0.5 ? 13 : 12}`, w: 176, active: false },
  ];
  let tx = px;
  for (const tab of tabs) {
    fillRR(ctx, tx, top + 126, tab.w, 42, 21, tab.active ? C.ink : '#F3ECE4');
    text(ctx, tab.label, tx + tab.w / 2, top + 153, { size: 20.5, weight: 640, color: tab.active ? '#fff' : C.muted, align: 'center' });
    tx += tab.w + 12;
  }
  text(ctx, 'Newest first', 1648, top + 153, { size: 19, weight: 550, color: C.muted, align: 'right' });

  // rows
  const rowX = px, rowW = 1096, rowH = 118, gap = 14, y0 = top + 188;
  INBOX_ROWS.forEach((row, i) => {
    const ry = y0 + i * (rowH + gap);
    const isRow1 = i === 0, isRow2 = i === 1, isRow3 = i === 2, isRow4 = i === 3;
    const rowApproved = isRow1 ? approved : !isRow4;
    const rowFeatured = isRow3 || (isRow2 && featured > 0.5);
    // card
    fillRR(ctx, rowX, ry, rowW, rowH, 22, '#FFFFFF');
    let border = '#EFE4D9';
    if (isRow1 && approved > 0) border = mix('#EFE4D9', '#8FBAA5', approved);
    if (isRow4) border = '#EFE4D9';
    strokeRR(ctx, rowX, ry, rowW, rowH, 22, border, isRow1 && approved > 0 ? 2.2 : 1.7);
    if (isRow1) {
      const k = pulse(u, approveClick, approveClick + 0.6, 0.08, 0.35);
      if (k > 0) { ctx.save(); ctx.globalAlpha = k * 0.9; strokeRR(ctx, rowX - 4, ry - 4, rowW + 8, rowH + 8, 25, '#75A894', 3); ctx.restore(); }
    }
    initialAvatar(ctx, rowX + 46, ry + 59, 27, row.name, row.hue);
    text(ctx, row.name, rowX + 88, ry + 46, { size: 24, weight: 690, color: C.ink });
    const nw = measure(ctx, row.name, { size: 24, weight: 690 });
    text(ctx, row.role, rowX + 88 + nw + 12, ry + 46, { size: 19.5, weight: 520, color: C.muted });
    const qo = { size: 20.5, weight: 500 };
    text(ctx, clipText(ctx, row.quote, 606, qo), rowX + 88, ry + 82, { ...qo, color: C.muted });
    tinySpokes(ctx, rowX + 816, ry + 38, isRow2 ? clickAge(u, [featureClick]) : -1, C.gold);

    // status chip
    const chipX = rowX + rowW - 86, chipY = ry + 36;
    if (isRow1) {
      statusChip(ctx, chipX, chipY, 'pending', 1 - approved);
      statusChip(ctx, chipX, chipY, 'approved', approved);
    } else if (isRow4) statusChip(ctx, chipX, chipY, 'pending');
    else statusChip(ctx, chipX, chipY, 'approved');

    // approve button
    const abx = rowX + rowW - 318, aby = ry + 66, abw = 130, abh = 38;
    if (isRow4) {
      fillRR(ctx, abx, aby, abw, abh, 19, C.ink);
      text(ctx, 'Approve', abx + abw / 2, aby + 26, { size: 19, weight: 640, color: '#fff', align: 'center' });
    } else {
      const a = isRow1 ? approved : 1;
      if (a < 1) {
        ctx.save(); ctx.globalAlpha = 1 - a;
        const p = isRow1 ? pressAt(u, [approveClick]) : 0;
        fillRR(ctx, abx, aby, abw, abh, 19, mix('#1B1425', '#2B2036', p));
        text(ctx, 'Approve', abx + abw / 2, aby + 26, { size: 19, weight: 640, color: '#fff', align: 'center' });
        ctx.restore();
      }
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        fillRR(ctx, abx, aby, abw, abh, 19, '#EAF4EE'); strokeRR(ctx, abx, aby, abw, abh, 19, '#BFD9CB', 1.5);
        check(ctx, abx + 28, aby + 19, 10, '#2F5949');
        text(ctx, 'Approved', abx + 44, aby + 25, { size: 18.5, weight: 640, color: '#2F5949' });
        ctx.restore();
      }
    }
    // feature button
    const fbx = abx + 138, fby = aby, fbw = 130, fbh = 38;
    const feat = isRow3 ? 1 : isRow2 ? featured : 0;
    const fbBg = mix('#FFFDFA', '#FFF4DB', feat), fbLine = mix('#E6D8C9', '#E7C170', feat), fbText = mix('#5F5468', '#855C0B', feat);
    fillRR(ctx, fbx, fby, fbw, fbh, 19, fbBg); strokeRR(ctx, fbx, fby, fbw, fbh, 19, fbLine, 1.6);
    drawStar(ctx, fbx + 27, fby + 19, 9.5, feat > 0.5 ? C.gold : null, feat > 0.5 ? null : '#9B8E9F');
    text(ctx, feat > 0.5 ? 'Featured' : 'Feature', fbx + 44, fby + 25, { size: 18.5, weight: 640, color: fbText });
    // click ripple for feature
    if (isRow2) drawClick(ctx, fbx + 65, fby + 19, clickAge(u, [featureClick]), C.gold);
    if (isRow1) drawClick(ctx, abx + 65, aby + 19, clickAge(u, [approveClick]), C.sage);
  });

  // cursor
  const cur = cursorAt([[0, 1620, 910], [0.32, 1620, 910], [1.05, 1395, 413], [1.95, 1395, 413], [2.48, 1533, 545], [3.2, 1533, 545], [3.65, 1310, 760]], u);
  drawCursor(ctx, cur.x, cur.y, pressAt(u, [approveClick, featureClick]), 1.45);
  ctx.restore();
}

