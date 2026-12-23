---
title: Raveproof Content Strategy & 90-Day Editorial Engine
date: 2026-12-23
tags: [raveproof, marketing, content, editorial, strategy]
status: active
---

# Content Strategy & Editorial Engine

Content is the backbone of Raveproof's marketing. This file is the constitution for the content pod (`content-director` + 8 specialists). Research inputs: `research/raw/content-trends.md`, `raw/audience-seo.md`, `raw/competitors.md`.

## 1. Content mission

> **Help small teams turn real customer words into proof that sells — and show our work in public while we build the calmest tool to do it.**

We are not a "testimonial SaaS blog". We are a small, honest **proof lab**: we publish useful guides and templates for asking better, approving carefully, designing proof that fits, and measuring it without surveillance — and we use a clearly labelled fictional demo studio to show every idea in practice.

## 2. Who we write for

Primary (see `context/personas.md`): **Maya** (coach/course creator), **Raka** (agency/freelancer), **Dev** (indie SaaS founder), **Sari** (local business). One asset speaks to one of them. Secondary: beta-builders/reviewers who value craft and honesty.

## 3. The 6 pillars

| Code | Pillar | Big question it answers | Share | Primary personas | Primary channels |
| --- | --- | --- | --- | --- | --- |
| **AB** | Ask Better | How do I get testimonials that are specific, useful and honest? | 25% | Maya, Sari | SEO, LinkedIn, Instagram |
| **PB** | Proof Without Bloat | Why do most testimonial pages feel like brag walls — and what does calm software look like? | 15% | Dev, Raka, Maya | LinkedIn, X, newsletter, launch |
| **PL** | The Proof Lab | What makes one testimonial page believable and another forgettable? (teardowns, anatomy, before/after) | 20% | All | Instagram carousels, vertical video, blog, LinkedIn |
| **OL** | One Line Embed | How do the embed, themes, Shadow DOM and cookieless measurement actually work? | 15% | Dev, Raka | SEO/docs, X, Show HN, dev communities |
| **AL** | Agency & Local Proof | How do agencies and local businesses run proof as a repeatable workflow? | 15% | Raka, Sari | LinkedIn, SEO, partnerships, email |
| **PP** | Proof in Public | What are we building, deciding and learning in beta — with receipts? | 10% | Builders, all | X, Indie Hackers, HN, newsletter, changelog |

**Mix guardrail:** 60% durable/useful (AB, PL, OL, AL), 25% POV/build-in-public (PB, PP), 15% product/launch. Reviewed monthly.

## 4. Series (repeatable formats)

| Series | Pillar | Format | Cadence | Description |
| --- | --- | --- | --- | --- |
| **The Proof Lab** | PL | Blog teardown + 7-slide carousel + 30–45 s vertical video | Weekly from W3 | Take a fictional demo brand (Fern & Field, Halcyon Studio — always labelled) or an opt-in real page, and rebuild its proof step by step. One lesson per episode. |
| **Ask Better** | AB | SEO guide + swipe templates | Bi-weekly | Questions, scripts and timing that get specifics instead of "great service!" |
| **One Line Embed** | OL | Dev guide + short screen recording | Bi-weekly | Real embed mechanics: Shadow DOM, themes, CTA counters, what cookieless analytics can and can't see. |
| **Proof Without Bloat** | PB | POV essay / LinkedIn + X post | Weekly | Category POV: pending-by-default, approval before applause, why review suites overdid it. |
| **Agency Proof Ops** | AL | Guide + template pack + partner teardown | Monthly | A repeatable deliverable for client sites; ethically leads to the Agency waitlist. |
| **Proof in Public** | PP | Changelog / "what we shipped + got wrong" note | Weekly | Real screenshots, real decisions, real feedback. Only real numbers. |
| **Proof Notes** | all | Email newsletter | Bi-weekly (→weekly if healthy) | One teardown, one usable template, one product note, one demo CTA. |

## 5. Editorial standards (non-negotiable)

1. **One job per asset.** One persona, one takeaway, one clear next action.
2. **Useful before promotional.** A reader can apply it without signing up. The product appears where it genuinely helps, never shoehorned into every paragraph.
3. **Specific beats clever.** Concrete scenes, named mistakes, real product details, real numbers only, labelled examples.
4. **No AI slop.** See banned openings/words/patterns in `context/brand-kit.md` and `.opencode/skills/brand-edit/SKILL.md`. Banned openers: "In today's fast-paced digital world…", "In the ever-evolving landscape…", "Ever wondered why…?". Banned filler: seamlessly, robust, unlock, elevate, harness, leverage, revolutionize, game-changer, delve, empower, cutting-edge.
5. **No fabricated proof.** No fake customers, quotes, stats, logos, case studies, revenue, awards or "trusted by". Fern & Field and Halcyon Studio are **fictional demo brands** and must be labelled in the asset, caption and alt text.
6. **Honest beta.** Use the fact-sheet phrasing only: Free $0 plan; during public beta Pro features are unlocked free while billing is finished; no card; Agency is waitlist-only; no date promised.
7. **Dated competitor facts.** Any competitor feature/price comes from their own current page, dated and linked, and cleared by `proof-steward`. No trash talk. Default to status-quo comparisons (spreadsheet, Google Forms, screenshots, Google Reviews).
8. **Channel-native.** LinkedIn ≠ X ≠ email ≠ slide deck. Re-hook and re-structure per channel.

## 6. Formats & specs

| Asset | Length / shape | Notes |
| --- | --- | --- |
| Pillar guide / blog | 1,200–2,000 words, answer-first, H2 questions, one original artifact (template, checklist, annotated demo screenshot), FAQ, single CTA | SEO brief required; frontmatter; sources |
| Comparison / alternative page | 1,000–1,600 words, fair table, dated checks, "who it's for / not for" honesty | `proof-steward` mandatory for competitor rows |
| Free tool / template | Works without signup, useful output, soft CTA | e.g., Testimonial Questions Generator |
| LinkedIn post | 2-line hook → 150–300 words, short paragraphs → question/soft CTA | Text-first; demo link in comment; 0–3 hashtags |
| LinkedIn carousel | 7–9 slides, ≤22 words per slide | Visual rendered or native doc; numbered docs acceptable |
| X single / thread | ≤280 chars/post; thread 5–7 posts, each self-contained | No "🧵" opener, no recap finale; link in reply/bio |
| Instagram carousel | 6–10 slides, slide 1 hook, last CTA; caption first line hooks | Save-worthy; 3–5 niche hashtags |
| Short video (Reel/TikTok/Shorts) | 20–45 s, 9:16, hook in first 2 s, visual change every 3–5 s, captions | Real captures/motion graphics; safe zones top 12%/bottom 25% clear |
| YouTube long-form | 6–10 min, chapters, screen recording + honest caveats | 1/month from phase 2 |
| Newsletter | 5 blocks: opener → one idea → one example/template → product note → one CTA; first 100–150 chars carry the point | Plain-text friendly; subject ≤45 chars |
| Email lifecycle | 3–6 emails, one job each | Schema in `data/emails.json`; unsubscribe placeholder |
| Community post | Value-first, member voice, no link unless allowed | Disclose founder status when mentioning Raveproof |
| Free tool/lead magnet | Single job, runs in browser, no email wall | Downloadable/saveable output |

## 7. The weekly engine (one pillar → 10–14 derivatives)

**Weekly rhythm (Mon → Fri):**

| Day | Stage | Owner | Output |
| --- | --- | --- | --- |
| Mon | Signal + slate + brief | `content-director` (+ `seo-strategist` for search-led) | Week slate, 1 brief, atoms list |
| Mon–Tue | Pillar draft | `longform-writer` | Pillar saved in `content/blog/` or `content/guides/` |
| Tue | Derivatives draft | `content-repurposer` → `social-writer`, `email-marketer`, `video-scripter` | 10–14 native items in data files + repurposing doc |
| Wed | Visuals | `visual-designer` | Cards/carousel/OG rendered + inspected |
| Thu | Edit + proof gates | `brand-editor` → `proof-steward` | Verdicts; fixes applied; status → `proofed`/`visual` |
| Thu–Fri | Schedule / publish | Human presses publish; `community-manager` engages | Status → `scheduled` → `published` |
| Next Fri | Measure | `growth-analyst` | 7-day signal note; decisions |

**Waterfall (default distribution of one pillar):**
- Day 0: pillar publishes + anchor LinkedIn post + X post.
- Day 1: Instagram carousel (7–9 slides) with caption + first Reel/Short cut from real captures.
- Day 2: second LinkedIn post (different atom/format, e.g., story vs list) + X thread or 2 standalone posts.
- Day 3: community post (Reddit/Indie Hackers/IH, rules permitting) + Threads/X observation.
- Day 4: newsletter blurb or standalone email; second short video.
- Day 5–7: replies, quote-visuals, carousel reshare in Stories; log what worked.
- Day 8+: evergreen refresh, Pinterest/YouTube Shorts cross-post, next pillar connection.

**Atom extraction:** each pillar yields 5–9 atoms (one claim, mistake, stat-with-source, example, step, template, quote-from-demo, before/after). One atom per derivative. If a pillar has fewer than 5 atoms, fix the pillar or accept a smaller waterfall.

## 8. 90-day calendar (summary — full day-by-day in `data/calendar.json`)

**Window:** Mon Jan 4 → Sun Apr 4, 2027 (13 weeks). Start date is a recommended plan; shift everything by whole weeks if launch timing changes, keep sequences intact.

| Wk | Dates | Theme | Pillar | Anchor asset (path plan) | Launch/action |
| --- | --- | --- | --- | --- | --- |
| 1 | Jan 4–10 | The 5 questions that get testimonials people actually read | AB | Free **Testimonial Questions Generator** + guide `content/blog/testimonial-questions.md` | Tool live; baseline tracking starts |
| 2 | Jan 11–17 | Proof without bloat: why approval comes before applause | PB | Launch kit `content/launch/product-hunt.md` + manifesto post | **Product Hunt launch (Wed Jan 13)** + directory wave |
| 3 | Jan 18–24 | Anatomy of a testimonial that actually sells | PL | `content/blog/anatomy-of-a-great-testimonial.md` + Proof Lab ep.1 | Show HN / dev post |
| 4 | Jan 25–31 | One line, zero style leaks: embedding a wall anywhere | OL | `content/blog/embed-testimonial-wall.md` | Embed demo spotlight |
| 5 | Feb 1–7 | How to ask for a testimonial: 12 scripts that work | AB | `content/blog/how-to-ask-for-a-testimonial.md` | Templates pack |
| 6 | Feb 8–14 | The agency proof kit: one repeatable client deliverable | AL | `content/blog/agency-proof-kit.md` | Agency waitlist push + 5 partner pitches |
| 7 | Feb 15–21 | What cookieless proof analytics can (and can't) tell you | OL/PB | `content/blog/cookieless-testimonial-analytics.md` | Privacy angle; Indie Hackers post |
| 8 | Feb 22–28 | Proof Lab: rebuilding a fictional ceramics studio's wall | PL | `content/blog/proof-lab-fern-and-field.md` | First "real page opt-in audit" invite |
| 9 | Mar 1–7 | Consent, edits and approvals: a practical testimonial policy | AB/PB | `content/blog/testimonial-consent-checklist.md` | Lead magnet: consent checklist |
| 10 | Mar 8–14 | Local proof: from WhatsApp praise to a page that sells | AL | `content/blog/local-business-testimonials.md` | Local business angle wave |
| 11 | Mar 15–21 | Four themes, one wall: design proof that looks like you | OL/PL | `content/blog/testimonial-wall-design.md` | Theme gallery carousel |
| 12 | Mar 22–28 | One link away: 30 days of beta lessons (honest) | PP | `content/blog/beta-lessons.md` | Build-in-public recap; real numbers only |
| 13 | Mar 29–Apr 4 | Audit your proof page in 10 minutes + 90-day review | PL/AB | `content/blog/proof-page-audit.md` + checklist | Quarter review; plan next 90 days |

Each week ships: 1 pillar (or tool), 2 LinkedIn posts, 1 X post/thread, 1–2 Instagram assets, 1 newsletter note (bi-weekly), 2 video scripts/cuts, 1 community prompt. See `data/calendar.json` for the day-by-day assignments.

## 9. Repurposing rules

- Never paste the same text twice. Each platform gets a native hook, length and structure.
- Every derivative must stand alone (assume the reader saw nothing else).
- 60/40 value-to-promotion at most; direct product CTAs belong mainly to launch/product atoms.
- Visual briefs are specific: what to show, key text, template type. Prefer real product captures + labelled demo UI.
- Append new IDs to `data/social.json`; never overwrite or delete existing entries.
- Resolve `[VERIFY]` flags or drop them before repurposing.

## 10. SEO/AEO in the content mix

Search-led pillars follow `strategy/seo-aeo-strategy.md`. Every article gets: answer-first opening (≤60 words), one original artifact, FAQ for real questions, internal links with descriptive anchors, named author/date, and schema recommendation (Article + FAQPage where eligible). Own **questions, request scripts, consent, examples, embedding, privacy-friendly proof** clusters. No keyword stuffing; no invented search volumes.

## 11. The first 10 content experiments (to test, not assume)

1. Fictional-demo teardown ("The Proof Lab") vs generic how-to guide — which gets more saves/sends?
2. Carousel ("3 fixes for a weak testimonial wall") vs single-image card — saves and profile taps.
3. Video hook: "Your best testimonial is buried in a WhatsApp chat" vs "Stop asking 'can you write a testimonial?'" — 3-second hold.
4. LinkedIn text-first with link in comment vs no link at all (soft CTA) — UTM demo visits.
5. Newsletter subject: proof-led ("3 fixes for a weak wall") vs utility-led ("Steal our 12 testimonial questions") — clicks.
6. Free tool as top-of-funnel: Questions Generator → demo CTA vs no CTA — tool completion and demo click rate.
7. Request-script guide with copy-paste templates vs without — time on page, replies.
8. X thread vs 3 standalone posts on the same atom — bookmarks/profile clicks.
9. Community post without link vs with link (only where rules allow) — replies and sentiment.
10. Social proof framing: "fictional demo brand" disclosure in first line vs caption end — trust comments and demo clicks (never remove the label).

## 12. Kill/scale rules

- **Scale** a format/channel when a 3-week rolling trend improves on its primary metric and it takes ≤2 h/week to maintain.
- **Iterate** once when a format is new or traffic is too low to judge.
- **Kill** a channel/format that misses its leading indicator for 4 consecutive weeks or costs >3 h/week for no measurable signal. Record the decision in `decisions.md`; don't silently stop.
- **Never kill** an asset that's early for SEO; give pillar articles 8–12 weeks before judging search performance.

## 13. Definitions of done

- **Pillar:** saved with frontmatter + sources; `brand-editor` verdict ship; `proof-steward` PASS; visual/OG brief ready; internal links live; 3 repurposing atoms noted.
- **Social asset:** native text/brief complete, fact-checked, one CTA, visual rendered if the brief calls for one, alt text, UTM link, status set.
- **Email:** JSON/Markdown complete, subject + preheader, plain-text feel, unsubscribe placeholder, deliverability check.
- **Video script:** timed beats, visuals mapped to existing captures/assets, hook justified, risks, CTA.
- **Visual:** rendered PNG inspected for overflow/contrast/labels at full size and 25%; registered in `cards.json`.

---

*Owner: `content-director`. Changes to pillars, cadence or standards require a dated decision in `decisions.md`.*
