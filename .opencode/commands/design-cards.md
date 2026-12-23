---
description: Produce or update social cards, carousels and OG images using the visual studio
agent: visual-designer
---

Design and render visual assets for: $ARGUMENTS

Inspect `marketing/data/cards.json`, `marketing/studio/` and the existing assets in `marketing/assets/social/`. Follow the Raveproof visual system in `marketing/context/brand-kit.md`. For each requested card: choose format/dimensions, write the exact on-card copy (fact-sheet-safe, demo labels where relevant), define hierarchy and accent, add or update the entry in `marketing/data/cards.json`, then render. Keep everything inside the canvas — no clipped text, no overflow, readable at thumbnail size. Use only real screenshots or labelled demo UI; no fake review cards presented as real customers.

Return: files rendered (paths), intended use, copy for each, any overflow/contrast fixes made and any remaining issues. Save and append to `marketing/data/cards.json`; do not delete existing cards.
