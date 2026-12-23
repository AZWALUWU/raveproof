---
description: Write a fact-checked, SEO-ready long-form article from topic or brief
agent: content-director
---

Produce a publish-ready Raveproof blog article for: $ARGUMENTS

Run this chain:
1. `seo-strategist`: research the query intent, SERP shape (if accessible), cluster role, title tag, meta description, outline, questions to answer, internal links and cannibalization check. Save/attach the brief.
2. `longform-writer`: write the article to `marketing/content/blog/<slug>.md` using the brief and `marketing/context/` files. Follow the fact sheet; mark anything unverified as `[VERIFY: …]`, never invent proof. Include frontmatter, sources, internal links and visual briefs.
3. If a comparison involves competitors, verify pricing/features from current official pages and date them; hand to `proof-steward`.
4. `brand-editor`: line-edit for voice and anti-slop, keeping meaning and facts unchanged.
5. `proof-steward`: gate every claim, stat, demo label and link. Fix all FAIL items before finishing.

Return: file path, word count, title tag + meta description, 3 key takeaways, internal links used, residual `[VERIFY]` items (should be none), and the top 3 repurposing angles for `content-repurposer`. If subagents cannot be called, do each role's work sequentially yourself and label the gates you performed.
