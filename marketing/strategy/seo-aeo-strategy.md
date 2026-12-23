---
title: Raveproof SEO & AEO Strategy
date: 2026-12-23
tags: [raveproof, marketing, seo, aeo, content]
status: active
---

# SEO & AEO Strategy

**Owner:** `seo-strategist` · **Reality check:** raveproof.app-test2.workers.dev is a `workers.dev` subdomain with no domain authority, no Search Console history yet and no paid keyword tool in this setup. We treat search as a compounding 6–12 month bet and favour **long-tail, high-intent, product-led** topics we can genuinely answer better than generic marketing blogs. **No search volumes or difficulty scores are invented here.** Validate with Search Console + a real keyword tool when available; record dates when you replace a hypothesis with data.

Research inputs: `marketing/research/raw/audience-seo.md`, `raw/competitors.md`, `raw/content-trends.md`.

## 1. How we win search (and AI answers)

1. **Job-to-be-done queries first.** Buyers search "how to ask for a testimonial", "what questions to ask for a testimonial", "testimonial examples", "how to add testimonials to my website" — not "testimonial SaaS". Our pillars map 1:1 to those jobs.
2. **Utility pages + free tool.** The Testimonial Questions Generator and swipe files deliver value before signup, then earn links and repeat visits.
3. **Product-led proof.** We can show a live, fictional labelled demo wall, a real embed page and actual docs. Generic SaaS blogs cannot.
4. **Specific, fair comparisons.** Status-quo comparisons (spreadsheet, screenshots, Google Forms, Google Reviews) first; competitor pages only with dated, verified facts and honest concessions.
5. **AEO/GEO basics, no hacks.** Google's own AI-optimization guidance (fetched 23 Dec 2026, cited in `content-trends.md`): foundational SEO still applies to generative AI features — crawlable pages, unique non-commodity content, accuracy, freshness. No special "AI-only" rewrites, no `llms.txt` requirement (we can still add a simple factual `llms.txt` later; optional).
6. **Answer-first structure.** Every search-led page opens with a direct 40–60 word answer, uses question-shaped H2s, tables/checklists, clear authorship/date, and quotable 1–3 sentence definitions.
7. **Internal link hygiene.** Pillar ↔ cluster ↔ tool ↔ demo wall. Every new page gets 2–3 inbound internal links from existing content before launch.

## 2. Topic clusters & priority queue

Hierarchy: **Pillar page** (broad job) → **Cluster pages** (specific questions/use cases) → **Conversion/tool pages** (free tool, comparisons, demo).

### Cluster A — Ask Better (questions, requests, examples) — *primary priority*
| Proposed URL | Working title | Type | Intent | Priority | Target quarter |
| --- | --- | --- | --- | --- | --- |
| `/blog/testimonial-questions` | 47 testimonial questions that get specific answers (not "great service!") | Pillar guide | Informational | **Now** | Q1 (W1) |
| `/tools/testimonial-questions` | Testimonial Questions Generator | Free tool | Informational/tool | **Now** | Q1 (W1) |
| `/blog/how-to-ask-for-a-testimonial` | How to ask for a testimonial (with 12 copy-paste scripts) | Pillar guide | Informational | **Now** | Q1 (W5) |
| `/blog/anatomy-of-a-great-testimonial` | Anatomy of a testimonial that actually sells | Guide + examples | Informational | **Now** | Q1 (W3) |
| `/templates/testimonial-request-scripts` | Testimonial request swipe file (email, DM, SMS, Slack) | Template/tool | Informational/commercial | Next | Q1–Q2 |
| `/blog/testimonial-examples` | Testimonial examples (and what makes each work) | Examples | Informational | Next | Q2 |
| `/blog/testimonial-consent-checklist` | Testimonial consent, edits and approvals: a practical checklist | Guide | Informational | **Now** | Q1 (W9) |
| `/blog/how-to-write-a-testimonial` | How to write a testimonial (for customers) | Guide | Informational | Later | Q2 |

### Cluster B — Design, embed & host
| Proposed URL | Working title | Type | Intent | Priority | Target |
| --- | --- | --- | --- | --- | --- |
| `/blog/embed-testimonial-wall` | How to embed a testimonial wall on any website (one line, no style leaks) | Pillar how-to | Informational/transactional | **Now** | Q1 (W4) |
| `/blog/testimonial-wall-design` | Testimonial wall design: 4 themes, one wall, and what changes | Design guide | Informational | **Now** | Q1 (W11) |
| `/blog/wall-of-love-examples` | Wall of love examples: what works (and what to copy) | Examples | Informational | Next | Q2 |
| `/blog/add-testimonials-wordpress` | How to add testimonials to WordPress (block editor + custom HTML) | How-to | Informational | Next | Q2 (after verifying steps) |
| `/blog/add-testimonials-webflow-framer` | How to add a testimonial wall to Webflow / Framer / Squarespace (where custom code is allowed) | How-to | Informational | Later | Q2 (after verifying steps) |
| `/embed-demo` (existing product page) | Embed demo | Product page | Transactional | Exists | Optimize title/meta when app pages are in scope |

### Cluster C — Proof operations, agencies & local
| Proposed URL | Working title | Type | Intent | Priority | Target |
| --- | --- | --- | --- | --- | --- |
| `/blog/agency-proof-kit` | The agency proof kit: a repeatable testimonial wall for client sites | Use-case guide | Commercial | **Now** | Q1 (W6) |
| `/blog/local-business-testimonials` | Local business testimonials: from WhatsApp praise to a page that sells | Use-case guide | Commercial | **Now** | Q1 (W10) |
| `/blog/testimonials-for-coaches-course-creators` | Testimonials for coaches and course creators | Use-case guide | Commercial | Next | Q2 |
| `/blog/saas-landing-page-social-proof` | Social proof for SaaS landing pages (without a review platform) | Use-case guide | Commercial | Next | Q2 |
| `/blog/proof-page-audit` | How to audit your testimonial page in 10 minutes (+ checklist) | Guide + lead magnet | Informational | **Now** | Q1 (W13) |

### Cluster D — Privacy, measurement & engineering
| Proposed URL | Working title | Type | Intent | Priority | Target |
| --- | --- | --- | --- | --- | --- |
| `/blog/cookieless-testimonial-analytics` | Cookieless testimonial analytics: what you can measure without tracking anyone | Guide | Informational | **Now** | Q1 (W7) |
| `/docs/embed-and-analytics` | Raveproof Embed & Analytics Guide | Docs | Informational | Next | Q2 |
| `/blog/testimonial-widget-shadow-dom` | Why our embed renders in a Shadow DOM (and what that means for your site) | Engineering note | Informational | Later | Q2 |
| `/llms.txt` + `/about` + `/pricing` | Canonical factual pages for humans and AI answer engines | Pages | Navigational | Next | After app routes decided |

### Cluster E — Comparisons & alternatives
| Proposed URL | Working title | Type | Priority | Target |
| --- | --- | --- | --- | --- |
| `/compare/testimonial-tool-vs-spreadsheet-screenshots` | Raveproof vs spreadsheet / screenshots | Status-quo comparison | Next | Q2 |
| `/compare/google-forms-testimonial-wall` | Google Forms vs a testimonial wall with an approval inbox | Status-quo comparison | Next | Q2 |
| `/compare/free-testimonial-tools` | Free testimonial tools compared (dated, sourced) | Comparison | Next | Q2 |
| `/compare/raveproof-vs-senja` | Raveproof vs Senja (dated, verified, honest) | Competitor comparison | Later | Q2–Q3, only after re-verifying pricing |
| `/compare/raveproof-vs-testimonial-to` | Raveproof vs Testimonial.to | Competitor comparison | Later | Q2–Q3 |
| `/compare/raveproof-vs-famewall` | Raveproof vs Famewall | Competitor comparison | Later | Q2–Q3 |

**Comparison page rules:** verify pricing/features on vendor pages within 14 days, state access date + billing basis + link, include "who should choose them" and "who should choose us", never use "unlimited" loosely, never bash. `proof-steward` approval mandatory. If we cannot verify, do not publish.

## 3. Article brief formula (used by `seo-strategist`)

Every search-led piece gets a brief with: primary query + intent, audience (one persona), cluster role, target URL slug, title tag (≤60 chars where natural), meta description (≤155), H1, answer-first paragraph, H2 outline with the asset each section includes (template, table, checklist, annotated screenshot, demo link), entities/terms, internal links, external citations (real only), schema, CTA, differentiation vs generic SERP results, repurposing atoms, cannibalization check, `[VERIFY]` items.

**Title tag patterns:**
- Number + job: "47 Testimonial Questions That Get Specific Answers"
- How-to + constraint: "How to Embed a Testimonial Wall on Any Site (One Line)"
- Year only when the page is genuinely refreshed annually; never bump a date without updating.
- Avoid clickbait ("This one trick…"), avoid "Ultimate Guide".

## 4. On-page template for Raveproof articles

1. **Breadcrumb-free clean H1** that matches the query.
2. **Answer-first box** (40–60 words): the direct answer before any story.
3. **"Who this is for"** line / stage label.
4. **Body H2s as real questions or concrete steps.** Short paragraphs, examples, templates, labelled demo screenshots.
5. **One original artifact:** checklist, swipe file, annotated demo wall, mini-table of dated facts, or the tool.
6. **Raveproof fit:** one honest paragraph or callout about where the product helps; not a pitch in every section.
7. **FAQ** — 3–5 questions people actually ask; answers 1–3 sentences; FAQPage schema recommended only if Q&A is visible on the page and eligible per current guidelines.
8. **Author + published/updated date + sources.**
9. **One primary CTA** matched to intent: tool → generator/template; embed guide → embed demo / start free; agency guide → demo + Agency waitlist; local → demo wall/start free.
10. **Related reading:** 3 internal links + 1 tool/demo link.

**Schema recommendations:** `Article`/`BlogPosting` (headline, datePublished, dateModified, author, publisher, mainEntityOfPage, image), `HowTo` for genuine step-by-step (only if steps are visible), `FAQPage` where eligible, `BreadcrumbList` once real site structure exists. Product/app pages (`SoftwareApplication` with pricing) are a product-dev change — log as a recommendation, don't promise it's live.

## 5. Internal link map (ownership)

| From | To | Anchor idea |
| --- | --- | --- |
| Testimonial questions guide + tool | How to ask for a testimonial; Anatomy guide | "how to ask for one"; "what a strong testimonial looks like" |
| How to ask guide | Questions generator; request templates; consent checklist | "testimonial questions"; "consent checklist" |
| Embed guide | Embed demo; design guide; Beta Notes/technical note | "see the live embed demo"; "four themes" |
| Design guide | Two demo walls (labelled fictional); embed guide | "see it in Daylight and Editorial" |
| Agency kit | Embed guide; design guide; Agency waitlist CTA | "embed guide"; "join the Agency waitlist" |
| local business guide | Questions generator; two demo walls | "questions to ask"; "see a demo wall" |
| Cookieless analytics guide | Embed guide; analytics docs; demo workspace | "how the embed works"; "open the demo workspace" |
| Every pillar | One relevant earlier pillar + demo link | descriptive, context-first |

Rules: links must help the reader; no exact-match stuffing; the link target must exist (or be marked `planned` and added before publish).

## 6. AEO/GEO playbook (AI answer engines)

- **Be quotable:** define the thing in one plain sentence; use lists/tables for steps and comparisons; answer "what / how / cost / vs" directly.
- **Be verifiable:** author with a real bio, publish + update dates, outbound sources with names/years/links, and clear first-party vs third-party labels.
- **Be crawlable:** static HTML content pages (not client-only JS) — if we host marketing pages as a static site on Cloudflare, good; ensure sitemap + robots + canonical once a stable host exists.
- **Canonical facts:** keep `fact-sheet.md` numbers identical across web, README, and directories so models quote the right facts. Update all listings when pricing/beta changes.
- **Structured data:** Article/FAQ/HowTo/Breadcrumb as above; `Organization` + `SoftwareApplication` once we control a real domain and brand pages.
- **Avoid:** `llms.txt` cargo-culting (not required by Google; fine as a plain directory later), fake "AI-optimized" content, stats without sources, and any claim of ranking/GEO performance.
- **Measure:** Search Console queries/impressions/CTR (once verified) + generative-AI performance report where available + referral traffic from AI tools in server logs/UTM where detectable; until then it's qualitative.

## 7. Technical checklist when the marketing site exists

- [ ] Stable domain (custom domain preferred; workers.dev is fine for the app now)
- [ ] One canonical URL per page, clean kebab-case slugs, no dates in slugs
- [ ] XML sitemap, robots.txt, self-referencing canonicals
- [ ] Unique title + meta description; OG/Twitter tags with 1200×630 images
- [ ] Mobile-first; LCP < 2.5 s; fonts preloaded; images sized/compressed
- [ ] Descriptive alt text on every visual
- [ ] Accessible: contrast AA, focus states, semantic headings
- [ ] Redirects when URLs change; 404 page links to demos/tools
- [ ] JSON-LD valid; test with Rich Results test
- [ ] Search Console + analytics (consent-aware/aggregate) verified

## 8. Measurement & cadence

- **Weekly:** Search Console queries/pages (clicks, impressions, CTR, avg position) once verified; note new query clusters in `data/signals.md`.
- **Monthly:** refresh review — update one decaying or outdated page; fix titles/meta with low CTR; add internal links to new assets; cannibalization check.
- **Quarterly:** re-check competitor pricing pages; refresh comparison content; prune no-click/low-value pages (merge/redirect, don't leave thin pages).
- **Success signals (no fake targets):** pages indexed, non-brand impressions trending, comparisons/guides appearing for queries, tool sessions from organic, demo clicks from content. Report actuals, never invented numbers.

## 9. Open research questions (for `research-analyst` / `seo-strategist`)

- Which exact question phrasings do coaches/agencies enter? (Search Console + suggestions + forum language; see `raw/audience-seo.md`.)
- Does "wall of love" or "testimonial wall" have more intent? Which competitors rank for each?
- Which site-builder guide set is worth verifying hands-on (WordPress, Webflow, Framer, Shopify, Squarespace, Wix)?
- Is a custom domain worth acquiring this quarter? (Recommendation: yes before serious SEO/link building; workers.dev limits trust and cookies/canonicals.)
- What tools can we afford/access for real keyword data? Until then, qualitative priority only.
