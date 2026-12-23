'use strict';

// ---------- shared station chrome ----------
function pressAmt(t, p) { return Math.sin(Math.PI * clamp(seg(t, p - 0.05, p + 0.16))); }

function cardChrome(ctx, st, active) {
  const x0 = st.cx - 480, y0 = st.cy - 560;
  ctx.save();
  if (active > 0.05) { ctx.shadowColor = `rgba(255,96,72,${0.5 * active})`; ctx.shadowBlur = 95; ctx.shadowOffsetY = 0; }
  else { ctx.shadowColor = 'rgba(3,1,8,.62)'; ctx.shadowBlur = 85; ctx.shadowOffsetY = 38; }
  fillRR(ctx, x0, y0, 960, 1120, 46, '#FFFBF6');
  ctx.restore();
  ctx.save(); rr(ctx, x0 + 2, y0 + 2, 956, 1116, 44); ctx.clip();
  let g = ctx.createLinearGradient(x0, y0, x0 + 520, y0 + 560);
  g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(0.5, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, 960, 1120);
  g = ctx.createRadialGradient(x0 + 900, y0 + 1080, 0, x0 + 900, y0 + 1080, 460);
  g.addColorStop(0, 'rgba(255,138,61,.13)'); g.addColorStop(1, 'rgba(255,138,61,0)');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, 960, 1120);
  ctx.restore();
  strokeRR(ctx, x0, y0, 960, 1120, 46, 'rgba(255,255,255,.72)', 2.5);
  fillRR(ctx, x0 + 52, y0 + 48, 262, 48, 24, '#1B1425');
  circle(ctx, x0 + 78, y0 + 72, 5.5, '#FF6A5C');
  text(ctx, `${st.num} · ${st.label}`, x0 + 96, y0 + 79, { size: 19, weight: 720, color: '#FFF6EC', tracking: 2.1 });
  drawMark(ctx, x0 + 896, y0 + 72, 56);
}
function heading(ctx, x, y, str, o = {}) {
  text(ctx, str, x, y, { size: 58, weight: 600, family: 'Fraunces', color: '#1B1425', tracking: -1.1, ...o });
}

// ---------- 01 · Collect (form) ----------
function drawFormStation(ctx, t, k, st, active) {
  const x0 = st.cx - 480, y0 = st.cy - 560;
  cardChrome(ctx, st, active);
  const pr = pressAmt(t, HERO.P[0]);
  heading(ctx, x0 + 54, y0 + 180, 'Loved working');
  text(ctx, 'with us?', x0 + 54, y0 + 256, { size: 68, weight: 500, family: 'Fraunces', style: 'italic', color: '#DE4560', tracking: -0.8 });
  text(ctx, "One link. Real words, while they're warm.", x0 + 56, y0 + 300, { size: 24.5, weight: 500, color: C.muted });

  const px = x0 + 48, py = y0 + 338, pw = 864, ph = 726;
  fillRR(ctx, px, py, pw, ph, 34, '#FFFFFF'); strokeRR(ctx, px, py, pw, ph, 34, '#EFE3D6', 2);
  for (let i = 0; i < 5; i++) drawStar(ctx, x0 + 108 + i * 42, y0 + 406, 18, '#E8A526');
  text(ctx, 'They made our launch feel', x0 + 94, y0 + 482, { size: 30, weight: 520, color: C.ink });
  text(ctx, 'effortless — and our signups', x0 + 94, y0 + 522, { size: 30, weight: 520, color: C.ink });
  text(ctx, 'noticed straight away.', x0 + 94, y0 + 562, { size: 30, weight: 520, color: C.ink });
  circle(ctx, x0 + 120, y0 + 642, 24, '#E9A17E');
  text(ctx, 'MC', x0 + 120, y0 + 650, { size: 18, weight: 760, color: '#fff', align: 'center' });
  text(ctx, 'Maya Chen', x0 + 158, y0 + 638, { size: 24, weight: 680, color: C.ink });
  text(ctx, 'Founder, Loom & Larder', x0 + 158, y0 + 667, { size: 20.5, weight: 500, color: C.muted });
  ctx.fillStyle = '#F0E6DB'; ctx.fillRect(x0 + 94, y0 + 706, 774, 2);

  if (k > 0.01) {
    const kc = easeOutBack(clamp(k));
    const cw = 254, ch = 56, cx = x0 + 480, cyy = y0 + 800;
    ctx.save(); ctx.globalAlpha = clamp(k * 1.4); ctx.translate(cx, cyy); ctx.scale(0.7 + 0.3 * kc, 0.7 + 0.3 * kc); ctx.translate(-cx, -cyy);
    fillRR(ctx, cx - cw / 2, cyy - ch / 2, cw, ch, 28, '#E7F2EC'); strokeRR(ctx, cx - cw / 2, cyy - ch / 2, cw, ch, 28, '#BBD9CB', 2);
    circle(ctx, cx - cw / 2 + 32, cyy, 12, C.sage); check(ctx, cx - cw / 2 + 32, cyy, 7.5, '#fff');
    text(ctx, 'Published — live', cx - cw / 2 + 54, cyy + 8, { size: 22, weight: 660, color: '#2F5949' });
    ctx.restore();
  }

  const bx = x0 + 88, by = y0 + 884, bw = 784, bh = 92;
  ctx.save();
  ctx.translate(x0 + 480, y0 + 930); ctx.scale(1 - 0.05 * pr, 1 - 0.05 * pr); ctx.translate(-(x0 + 480), -(y0 + 930));
  ctx.save();
  ctx.shadowColor = rgba(mix('#FF4D73', '#3F6B5A', k), 0.42); ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
  const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  grad.addColorStop(0, mix('#FF4D73', '#3F6B5A', k)); grad.addColorStop(1, mix('#FF8A3D', '#5C937C', k));
  fillRR(ctx, bx, by, bw, bh, 46, grad);
  ctx.restore();
  strokeRR(ctx, bx, by, bw, bh, 46, 'rgba(255,255,255,.28)', 2);
  const a0 = 1 - smooth(seg(k, 0.25, 0.6)), a1 = smooth(seg(k, 0.3, 0.65));
  if (a0 > 0) {
    const lab = 'Share testimonial', lw = measure(ctx, lab, { size: 29, weight: 700 }), aw = 36, total = lw + 16 + aw, sx = x0 + 480 - total / 2;
    text(ctx, lab, sx, y0 + 941, { size: 29, weight: 700, color: '#FFFFFF', alpha: a0 });
    arrow(ctx, sx + lw + 16 + aw / 2, y0 + 930, 24, '#FFFFFF', 0);
  }
  if (a1 > 0) {
    const lab = 'Live on your wall', lw = measure(ctx, lab, { size: 29, weight: 700 }), total = 40 + 12 + lw, sx = x0 + 480 - total / 2;
    circle(ctx, sx + 20, y0 + 930, 19, 'rgba(255,255,255,.24)');
    check(ctx, sx + 20, y0 + 930, 11, '#FFFFFF');
    text(ctx, lab, sx + 52, y0 + 941, { size: 29, weight: 700, color: '#FFFFFF', alpha: a1 });
  }
  ctx.restore();
  text(ctx, 'Takes 30 seconds. No account needed.', x0 + 480, y0 + 1028, { size: 20.5, weight: 500, color: C.muted, align: 'center' });
}

// ---------- 02 · Curate (inbox) ----------
const INBOX_ROWS = [
  { q: ['Came for date night, left with two mugs', 'and a new weekend ritual.'], name: 'Dina Kartika', role: 'Studio regular', pending: true },
  { q: ['The team offsite was the highlight of our', 'quarter. Already planning the next one.'], name: 'Reza Pahlevi', role: 'Team offsite', pending: false },
  { q: ['They turned our wedding favours into the', 'thing guests kept talking about.'], name: 'Anindya Kirana', role: 'Bride-to-be', pending: false },
];
function drawInboxStation(ctx, t, k, st, active) {
  const x0 = st.cx - 480, y0 = st.cy - 560;
  cardChrome(ctx, st, active);
  const pr = pressAmt(t, HERO.P[1]);
  heading(ctx, x0 + 54, y0 + 180, 'One calm inbox');
  text(ctx, 'for every kind word.', x0 + 54, y0 + 250, { size: 62, weight: 500, family: 'Fraunces', style: 'italic', color: '#DE4560', tracking: -0.8 });
  text(ctx, 'Approve, feature, or hide. Nothing posts without you.', x0 + 56, y0 + 296, { size: 24, weight: 500, color: C.muted });

  const rowH = 198, rowW = 872, rowX = x0 + 44;
  INBOX_ROWS.forEach((row, i) => {
    const ry = y0 + 340 + i * 218;
    fillRR(ctx, rowX, ry, rowW, rowH, 28, '#FFFFFF');
    strokeRR(ctx, rowX, ry, rowW, rowH, 28, i === 0 && k > 0.05 ? mix('#EFE3D6', '#BFD9CB', k) : '#EFE3D6', 2);
    for (let s = 0; s < 5; s++) drawStar(ctx, x0 + 98 + s * 24, ry + 42, 9.5, '#E8A526');
    if (row.pending) {
      const pk = smooth(seg(k, 0.3, 0.65));
      fillRR(ctx, x0 + 210, ry + 28, 66, 29, 14.5, mix('#FFE8E3', '#E7F2EC', pk));
      text(ctx, pk > 0.5 ? 'Live' : 'New', x0 + 243, ry + 48, { size: 16.5, weight: 700, color: mix('#C43C52', '#2F5949', pk), align: 'center' });
    }
    row.q.forEach((line, li) => text(ctx, line, x0 + 92, ry + 86 + li * 32, { size: 24, weight: 540, color: C.ink }));
    const nw = text(ctx, row.name, x0 + 92, ry + 164, { size: 20.5, weight: 680, color: '#4A3F55' });
    text(ctx, '·  ' + row.role, x0 + 92 + nw + 8, ry + 164, { size: 20.5, weight: 520, color: C.muted });

    if (row.pending) {
      const bx = x0 + 696, by = ry + 60, bw = 200, bh = 78;
      ctx.save();
      ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(1 - 0.05 * pr, 1 - 0.05 * pr); ctx.translate(-(bx + bw / 2), -(by + bh / 2));
      ctx.save(); ctx.shadowColor = rgba(mix('#FF4D73', '#3F6B5A', k), 0.34); ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
      const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      g.addColorStop(0, mix('#FF4D73', '#E4F1EB', k)); g.addColorStop(1, mix('#FF8A3D', '#E4F1EB', k));
      fillRR(ctx, bx, by, bw, bh, 39, g);
      ctx.restore();
      strokeRR(ctx, bx, by, bw, bh, 39, mix('rgba(255,255,255,.3)', '#BFD9CB', k), 2);
      const tc = mix('#FFFFFF', '#2F5949', k);
      check(ctx, bx + 30, by + bh / 2, 11, tc);
      const la = 1 - smooth(seg(k, 0.3, 0.65)), lb = smooth(seg(k, 0.3, 0.65));
      if (la > 0) text(ctx, 'Approve', bx + 52, by + bh / 2 + 8, { size: 22, weight: 690, color: tc, alpha: la });
      if (lb > 0) text(ctx, 'Approved', bx + 52, by + bh / 2 + 8, { size: 22, weight: 690, color: tc, alpha: lb });
      ctx.restore();
    } else {
      const bx = x0 + 712, by = ry + 62, bw = 188, bh = 64;
      fillRR(ctx, bx, by, bw, bh, 32, '#EAF4EE'); strokeRR(ctx, bx, by, bw, bh, 32, '#C4DDD2', 2);
      check(ctx, bx + 30, by + bh / 2, 10, C.sage);
      text(ctx, 'Approved', bx + 50, by + bh / 2 + 7, { size: 20.5, weight: 680, color: '#2F5949' });
    }
  });
  text(ctx, '12 waiting for a word  ·  Nothing goes live until you say so', x0 + 480, y0 + 1024, { size: 20.5, weight: 500, color: C.muted, align: 'center' });
}
