# Raveproof Design System

Direction: **proof sheet**. A testimonial is a quote, and quotes belong on paper. The app reads like a printed letterpress proof: warm paper, dark ink, hairline rules, one stamp-red accent, and serif display type. Public walls keep their own per-brand themes; this file governs the Raveproof product surfaces (landing, auth, dashboard, public form chrome).

## Palette

| Token | Value | Use |
|---|---|---|
| paper | `#F5F0E6` | Page background |
| paper-2 | `#ECE5D7` | Quiet fills, hover rows, secondary panels |
| card | `#FFFDF8` | Cards, modals, inputs |
| ink | `#1C1917` | Primary text |
| ink-2 / mist | `#4D463C` | Secondary text (8.3:1 on paper) |
| faint | `#6B6156` | Tertiary text (5.5:1 on paper) |
| line | `#D6CCBA` | Decorative dividers and card borders |
| line-strong | `#8A7E6C` | Input and control borders (3.9:1, WCAG 1.4.11) |
| stamp | `#B3261E` | The single accent: primary CTA, active marker, key emphasis (5.8:1 on paper) |
| forest | `#1F6B45` | Approved / success text |
| amber | `#7A4E00` | Pending / warning text |
| indigo | `#4E3B8C` | Info / plan label text |

No gradients. No radial glow orbs. No backdrop blur except a single sticky bar if needed. No glass cards.

## Type

- Display and pull-quotes: **Fraunces** (self-hosted at `/tools/testimonial-questions/fonts/`), weight 600-700, tight tracking. It gives the "printed proof" character and is already shipped with the repo.
- Body and UI: system sans (`Segoe UI Variable` / system-ui). No webfont cost for body text.
- Labels are sentence case, weight 700, no uppercase tracking. No eyebrow pills above headlines.

## Shape and elevation

- Radii: cards `12px`, inputs and buttons `8px`, chips `4px`, avatars round. Buttons are not pill-shaped.
- Cards sit flat with a 1px border. Shadow is reserved for the modal and toast (elements that genuinely float above the page).
- Accent is used for primary actions, the active nav marker, and inline emphasis only. Status colours appear as text plus a tinted 12% background, never as a glowing dot.

## Motion

- Motion dial: 1 (state feedback only). Hover and pressed states, plus a short modal/toast entrance. No marquee, float, or pulse loops. `prefers-reduced-motion` is respected globally.

## Copy rules

- No em dashes, no invented metrics or logos, no negative-parallelism slogans.
- Sample testimonials are always labelled as fictional demo brands.
- Billing status is stated plainly: public beta, Pro features unlocked, no card collected.
