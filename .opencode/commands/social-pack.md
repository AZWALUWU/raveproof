---
description: Create a bundle of platform-native social posts, threads, carousels or captions
agent: social-writer
---

Create a social content pack for: $ARGUMENTS

Read `marketing/context/fact-sheet.md`, `brand-kit.md`, `personas.md`, `marketing/data/social.json` and the latest content in `marketing/content/`. Decide the job (awareness / consideration / conversion / community) and pillar first. Write platform-native items across the requested channels (or LinkedIn + X + Instagram by default), varying formats. Each item needs `id`, `platform`, `format`, `pillar`, `funnel`, `hook`, `body`, `cta`, `visual_brief`, `hashtags`, `status: draft`, `source_brief`.

Hard rules: no fabricated customers, stats, DMs or revenue; no fake urgency; no engagement bait or link spam; no AI slop; use only fact-sheet claims. For X threads and Instagram carousels return arrays. Save/append to `marketing/data/social.json` if asked or if it is clearly a library batch (do not overwrite existing items; add new IDs and keep valid JSON). Then self-check every post like a hostile reader and fix weak hooks. Return the count per platform, the 3 best hooks to test first, any visual briefs needed, and items that require `proof-steward` review.
