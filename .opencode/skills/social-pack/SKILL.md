---
name: Social Pack Builder
description: Produce platform-native social posts, threads, carousels and captions for Raveproof with the right structure, length and hooks for each network.
---

# Social Pack Builder

Use for weekly social batches, launch posts, or when `social-writer` needs a consistent pack.

## Inputs
- Brief: goal (awareness / consideration / conversion / community), pillar, persona, channel(s), count, CTA.
- Context: `marketing/context/fact-sheet.md`, `brand-kit.md`, `personas.md`, existing `marketing/data/social.json` (avoid duplicate hooks/IDs).

## Platform specs
| Platform | Format | Shape | Notes |
| --- | --- | --- | --- |
| LinkedIn | text post | Hook (2 lines) → 150–300 words, short paragraphs → question/soft CTA | 0–3 niche hashtags; no link-bait cliffhanger; links often better in comments |
| LinkedIn | carousel outline | 7–9 slides, slide 1 = hook + promise, slide 2 = stakes, 3–7 = steps/ideas, last = takeaway + CTA | Each slide ≤ 22 words; one idea |
| X | single post | One idea, ≤280 chars, concrete nouns, no hashtags unless a campaign tag | Strong first 5 words; avoid "🧵" |
| X | thread | 5–7 standalone posts, each adds a new idea; post 1 names the payoff; final post = specific CTA (no recap) | No numbering needed unless useful |
| Instagram | carousel | Slides array (6–10), big-idea headline, 1–2 support lines, final CTA | Caption: first line hooks before "more", 3–5 hashtags |
| Instagram / TikTok / Shorts | caption + script brief | Caption 1–2 lines + 3–5 hashtags; script beats for 20–35 s | Brief for `video-scripter`; no fake UGC |
| Threads | short post | 1–3 conversational lines, opinion/observation + question | No hard sell |
| Reddit | community post | Title + context + specific ask/lesson; no link unless rules allow | Member voice, no brand voice; no astroturfing |

## Writing rules
- Hooks must be **truthful to the body** and specific: a number, a named mistake, a concrete scene, a sharp distinction. Banned: "Here's the brutal truth", "Nobody talks about this", "This changed everything", "Agree?", "Thoughts?", "Happy to announce".
- No fabricated proof. Never invent a customer, DM, result, revenue, or "client said". Use product truths, labelled fictional demos (Fern & Field / Halcyon Studio), or hypothetical framing ("Imagine you run a ceramics studio…").
- Vary formats across a pack: story, teardown, myth/fact, list, build log, comparison, question, template.
- Voice: short sentences, concrete nouns, dry confidence, zero guru energy. No emoji confetti (≤1 relevant emoji only if the platform demands it).
- One CTA per asset. Mostly soft CTAs (follow, save, reply, try it free) — never every post is "sign up".

## Output schema (JSON items in `marketing/data/social.json`)
`id`, `platform`, `format` (`post` | `thread` | `carousel` | `caption` | `community`), `pillar`, `funnel`, `hook`, `body` (string, or array for threads/carousels), `caption` (for visuals), `cta`, `visual_brief`, `hashtags` (array), `status: "draft"`, `source_brief`, `scheduled_day` (optional).

## QA before returning
- Read every hook alone: would a stranger stop? Is it true?
- Check body for banned filler and clichés.
- Check each claim against the fact sheet.
- Return counts by platform, 3 hooks to test first, visual briefs to send, and any claims flagged for `proof-steward`.
