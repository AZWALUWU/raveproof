---
name: Raveproof Content Engine
description: End-to-end content production pipeline for Raveproof — from idea to brief, draft, edit, proof gate, visual, publish and repurpose. Use whenever producing or reviewing any marketing content.
---

# Raveproof Content Engine

The backbone workflow of Raveproof's content team. Every asset moves through these stages; do not skip the gates.

## Before you start (once per session)
Read, in this order:
1. `marketing/context/fact-sheet.md` — the claims ledger is law.
2. `marketing/context/brand-kit.md` — voice, lexicon, visual system.
3. `marketing/context/personas.md` + `message-house.md` — who and what we say.
4. `marketing/strategy/content-strategy.md` — pillars, formats, calendar rules.
5. `marketing/strategy/team-operating-system.md` — owners, handoffs, SLAs.
(Repo root: `C:\Users\azafi\projects\raveproof`; prefix with `raveproof/` if cwd is `projects`.)

## The pipeline

| Stage | Owner | Output | Gate |
| --- | --- | --- | --- |
| 1. Signal | `research-analyst` / `community-manager` / `growth-analyst` | Idea with audience, job, evidence (or labelled hypothesis) | `content-director` accepts into calendar |
| 2. Brief | `content-director` + `seo-strategist` | One-page brief: reader, takeaway, format, outline, proof, CTA, due | Brief passes "one job" test |
| 3. Draft | `longform-writer` / `social-writer` / `email-marketer` / `video-scripter` | Complete draft saved to canonical path | Self-check against brief and fact sheet |
| 4. Edit | `brand-editor` | Edited copy + change notes | Verdict: ship or rework |
| 5. Proof | `proof-steward` | Claims table + verdict | PASS or PASS WITH FIXES; FAIL stops the line |
| 6. Visual | `visual-designer` | Rendered card/carousel/OG with alt brief | No overflow, contrast AA, demo labels |
| 7. Publish | `content-director` / `community-manager` | Scheduled asset with UTM, alt text, CTA | Link tested, final text locked |
| 8. Atomize | `content-repurposer` | 10–14 native derivatives, sequenced | Each stands alone; no copy-paste |
| 9. Learn | `growth-analyst` | 7-day signal note; what to repeat/kill | Leading indicators, no vanity |

## Status vocabulary
`idea` → `briefed` → `draft` → `edited` → `proofed` → `visual` → `scheduled` → `published` → `repurposed` → `measured` / `killed`.
Every content record in `marketing/data/*.json` uses one of these statuses. Never mark `published` unless it actually shipped.

## Content standards
- **One job per asset:** one audience, one takeaway, one next action.
- **Specific > clever:** concrete scenes, real product details, real numbers with sources, labelled examples.
- **Useful before promotional:** the reader can do something with it even without signing up.
- **No AI slop:** banned openers, filler words and cliché structures are listed in `brand-kit.md`. Read it aloud; if it sounds like a template, kill it.
- **Proof or it doesn't ship:** any claim about Raveproof comes from the fact sheet; any external stat has source + year + URL. Demo brands (Fern & Field, Halcyon Studio) are always labelled fictional/sample.
- **Channel-native:** adapt structure, length, hook and CTA per platform — never paste the same text across channels.

## Output contract of any content run
1. Files created/updated (paths) and asset IDs.
2. What stage each asset reached and the verdict notes from editor/proof.
3. Unresolved risks / claims / assets needed.
4. The single next action (who, what, by when).

## Definition of done
An asset is done when it is saved in the right place, has an owner and status, passes `brand-editor` and `proof-steward`, has any needed visual rendered and inspected, and (if publishing) has CTA, UTM, alt text and a repurposing plan. "Here are some ideas" is never done.
