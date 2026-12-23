'use strict';

// 11 shots x 2.5 s = 27.5 s. Camera: (x, y) is the capture-space focus point [0..1] that sits
// at the centre of the visible stage above the caption bar; z zooms past the fit (1 = full 16:9 frame).
const PRODUCT = { W: 1920, H: 1080, DUR: 27.5, SHOT: 2.5, XF: 0.24, BAR: 828, N: 11 };

const SHOTS = [
  {
    type: 'capture', img: 'landing-hero.jpg', tag: 'RAVEPROOF.APP · LANDING',
    kicker: 'RAVEPROOF', head: 'Testimonials that sell, minus the bloat.', hl: [3, 4, 5],
    sub: 'One link to collect them. One wall to show them off.',
    from: { x: 0.50, y: 0.455, z: 1.10 }, to: { x: 0.46, y: 0.475, z: 1.18 },
  },
  {
    type: 'capture', img: 'form.jpg', tag: 'TESTIMONIAL FORM · COLLECT',
    kicker: '01 · COLLECT', head: "One link. Real words, while they're warm.", hl: [4, 5, 6],
    sub: 'No account needed. They rate, write, and send in about a minute.',
    from: { x: 0.50, y: 0.39, z: 1.02 }, to: { x: 0.50, y: 0.43, z: 1.17 },
  },
  {
    type: 'capture', img: 'dashboard-inbox.jpg', tag: 'DASHBOARD · INBOX',
    kicker: '02 · CURATE', head: 'You approve every word before it goes live.', hl: [2, 3],
    sub: 'Approve, feature, or hide. Nothing posts without you.',
    from: { x: 0.50, y: 0.39, z: 1.03 }, to: { x: 0.55, y: 0.42, z: 1.22 },
  },
  {
    type: 'capture', img: 'wall-light.jpg', tag: 'PUBLIC WALL · LIGHT THEME',
    kicker: '03 · DESIGN', head: 'Kind words, dressed like your brand.', hl: [4, 5],
    sub: 'Four hand-tuned themes. One accent colour. Zero CSS.',
    from: { x: 0.50, y: 0.39, z: 1.04 }, to: { x: 0.50, y: 0.455, z: 1.21 },
  },
  {
    type: 'capture', img: 'wall-editorial.jpg', tag: 'PUBLIC WALL · EDITORIAL THEME',
    kicker: '03 · DESIGN · EDITORIAL', head: 'Same reviews. Magazine finish.', hl: [2, 3],
    sub: 'Fraunces serif headlines, a calm sage accent, and room to breathe.',
    from: { x: 0.50, y: 0.385, z: 1.06 }, to: { x: 0.50, y: 0.45, z: 1.24 },
  },
  {
    type: 'capture', img: 'embed-snippet.jpg', tag: 'EMBED SNIPPET · ONE LINE',
    kicker: '04 · EMBED', head: 'Paste one line. Live anywhere.', hl: [3, 4],
    sub: 'One script tag. Shadow DOM keeps your styles to yourself.',
    from: { x: 0.50, y: 0.39, z: 1.03 }, to: { x: 0.56, y: 0.705, z: 1.32 },
  },
  {
    type: 'capture', img: 'embed-reviews.jpg', tag: 'LIVE ON A DEMO STOREFRONT',
    kicker: '04 · EMBED · IN PAGE', head: 'Reviews right where people decide.', hl: [3, 4],
    sub: 'A fictional ceramics studio, real widget, one line of code.',
    from: { x: 0.48, y: 0.385, z: 1.05 }, to: { x: 0.52, y: 0.40, z: 1.17 },
  },
  {
    type: 'duo', tag: 'MOBILE · WALL + FORM',
    kicker: 'EVERY SCREEN', head: 'Looks right on every screen.', hl: [3, 4],
    sub: 'Wall and form are responsive out of the box — no extra setup.',
  },
  {
    type: 'capture', img: 'dashboard-analytics.jpg', tag: 'DASHBOARD · ANALYTICS',
    kicker: '05 · MEASURE', head: "See what's working — without cookies.", hl: [4, 5],
    sub: 'Aggregate views, widget loads, and button clicks. No cookie banner.',
    from: { x: 0.50, y: 0.385, z: 1.03 }, to: { x: 0.52, y: 0.42, z: 1.17 },
  },
  {
    type: 'capture', img: 'dashboard-upgrade.jpg', tag: 'DASHBOARD · PLANS & UPGRADE',
    kicker: 'PRICING', head: 'Free to start. Pro is free during beta.', hl: [5, 6, 7],
    sub: 'No card, no countdown. The Agency plan opens when billing does.',
    from: { x: 0.50, y: 0.40, z: 1.03 }, to: { x: 0.50, y: 0.44, z: 1.17 },
  },
  { type: 'end', tag: '' },
];
