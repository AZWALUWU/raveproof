---
name: Visual Card Studio
description: Produce Raveproof social cards, carousel slides and OG images with the HTML/Playwright studio in marketing/studio, following the brand visual system and inspecting the rendered PNGs.
---

# Visual Card Studio

Use to render deterministic, on-brand visuals for social posts, carousels, launch covers and OG images.

## Files
- `marketing/studio/card.html` — HTML/CSS template (loads fonts from `videos/fonts/` or inline base64 when built).
- `marketing/data/cards.json` — every card/carousel definition (source of truth for copy and layout type).
- `marketing/studio/render-cards.mjs` — renders entries to `marketing/assets/social/<id>.png` using headless Chromium.
- `marketing/context/brand-kit.md` — colors, type, layout rules.

## Canvas formats
| Type | Size | Use |
| --- | --- | --- |
| `landscape` | 1200×675 | LinkedIn/X link cards, quotes, announcement |
| `portrait` | 1080×1350 | Instagram/LinkedIn carousel slides, saveable tips |
| `square` | 1080×1080 | generic social, testimonials/feature cards |
| `og` | 1200×630 | Open Graph / blog cover |
| `story` | 1080×1920 | story/Reels cover (leave safe zones) |

## Card kinds supported by the template
- `poster`: eyebrow + huge display headline with an optional gradient highlight + subline + footer mark. No image required.
- `quote`: editorial pull-quote or stat/claim card with a small "why it matters" line and footer (use only real product truths or clearly labelled demo snippets — never invented customer quotes).
- `list`: numbered/step list (3–5 items), big numbers in coral, concise lines.
- `demo`: product screenshot in a browser frame with caption; screenshot path from `docs/` or `videos/captures/`; label "demo" when showing fictional sample content.
- `carousel`: slide n of N, same system with sequence dots.

## Process
1. Draft the exact on-card copy first. Short: headline ≤8 words per line, support ≤18 words. Grade 6–8 reading level. Put the one idea on the card; details go in the caption.
2. Add entry/entries to `marketing/data/cards.json` with: `id`, `kind`, `format`, `eyebrow`, `title` (string or array of lines/segments with `hl` flag), `sub`, `footer` (optional), `image` (optional), `caption` (social caption), `alt` (accessibility alt text), `status: "draft"`.
3. Run `node marketing/studio/render-cards.mjs` (optionally `--only id1,id2`). It skips failed renders with a clear error.
4. **Inspect every PNG** for clipped/overflowing text, bad line breaks, contrast, and mobile readability (view at 25%). Fix and re-render. Check that demo labels are visible when screenshots include sample content.
5. Record final alt text next to the card entry for social posting.

## Rules
- No fake reviews, fake logos, fake stats, fake awards. Demo screenshots must be labelled. Only fact-sheet claims.
- Keep text away from edges: ≥64 px padding on 1080 widths, ≥80 px on OG.
- One accent highlight per card (coral gradient). Don't fill every line with gradient; the base is cream on aubergine.
- Fonts: Fraunces (display, italic optional) + Inter (UI/labels). Never default Arial/Times. Check font loading before screenshot (the renderer waits for `document.fonts.ready`).
- If a card is part of a carousel, keep consistent margins, footer and slide count; vary layouts across slides (poster → list → demo → quote) so the deck breathes.

## Output
List rendered files, which post each supports, copy + alt text, issues found/fixed, and anything still needing `proof-steward` or `brand-editor`.
