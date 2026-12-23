---
title: Raveproof AI Marketing Team — Operating System
date: 2026-12-23
tags: [raveproof, marketing, team, operating-system, agents]
status: active
---

# Team Operating System

Raveproof's marketing department is a team of **18 specialist AI agents** plus a human founder in the loop. This file explains who does what, how work flows between them, and how to run the machine every week.

- Agent definitions live in `.opencode/agents/` (source of truth in the repo; run `node marketing/tools/install-agents.mjs` to make them discoverable from the parent `projects/` workspace too).
- Reusable procedures live in `.opencode/skills/` (10 skills).
- Shortcuts live in `.opencode/commands/` (12 slash commands).
- Shared truth lives in `marketing/context/` (fact sheet, brand kit, message house, personas).
- **If any file in `marketing/context/` changes, all agents inherit it automatically because they read it first.**

## 1. Org chart

```
                        Human founder (final approval: publish, send, legal)
                                          │
                                 MARKETING DIRECTOR
                    strategy · priorities · briefs · QA · decisions log
            ┌─────────────────────────────┼─────────────────────────────┐
       STRATEGY & INSIGHT           CONTENT ENGINE (backbone)       GROWTH & LAUNCH
   brand-strategist             CONTENT DIRECTOR (editor-in-chief)  launch-manager
   research-analyst             ├─ seo-strategist                   partnerships-manager
   growth-analyst               ├─ longform-writer                  cro-copywriter
                                ├─ social-writer
                                ├─ email-marketer               QUALITY GATE
                                ├─ video-scripter               brand-editor
                                ├─ visual-designer              proof-steward (veto)
                                ├─ content-repurposer
                                └─ community-manager
```

## 2. Roster

### Command
| Agent | Mission in one line | Owns | Primary handoffs |
| --- | --- | --- | --- |
| `marketing-director` | Decide what matters and route work to the right specialists | Campaign briefs, weekly priorities, decision log, final QA | Everyone |
| `brand-strategist` | Keep positioning, message and voice sharp and distinct | `context/brand-kit.md`, `context/message-house.md`, taglines, narratives | `content-director`, `cro-copywriter`, `visual-designer` |
| `research-analyst` | Turn the open web into decisions with receipts | Competitor/battlecard research, stat verification, listening reports | `marketing-director`, `seo-strategist`, `proof-steward` |
| `growth-analyst` | Make the funnel legible; design honest experiments | Metric tree, experiment cards, UTM taxonomy, weekly scorecard | `marketing-director`, `cro-copywriter` |

### Content creation — the backbone
| Agent | Mission in one line | Owns | Primary handoffs |
| --- | --- | --- | --- |
| `content-director` | Editor-in-chief: plan the calendar, brief, assign, QA | `strategy/content-strategy.md`, `data/calendar.json`, briefs, final content QA | Pod + quality gate |
| `seo-strategist` | Find winnable search/AEO demand and write briefs | `strategy/seo-aeo-strategy.md`, article briefs, keyword clusters | `longform-writer`, `content-repurposer` |
| `longform-writer` | Write pillar articles, guides, newsletters, long copy | `content/blog/*.md`, longscripts | `content-repurposer`, `brand-editor` |
| `social-writer` | Write native posts/threads/carousels/captions | `data/social.json` | `visual-designer`, `community-manager` |
| `email-marketer` | Write lifecycle, launch and newsletter emails | `data/emails.json`, subject lines, deliverability notes | `growth-analyst`, `brand-editor` |
| `video-scripter` | Write short-form + YouTube scripts and storyboards | `data/videos.json`, shot lists | `visual-designer`, `content-repurposer` |
| `visual-designer` | Art direction + render cards/carousels/OG | `data/cards.json`, `assets/social/*.png`, visual rules | `social-writer`, `launch-manager` |
| `content-repurposer` | Atomize one pillar into 10–14 native assets | `data/social.json` additions, `content/repurposing/*.md` | `visual-designer`, `content-director` |
| `community-manager` | Engagement, replies, communities, UGC with consent | Engagement routine, reply scripts, `content/community/ugc-log.md` | `social-writer`, `content-repurposer` |

### Growth & conversion
| Agent | Mission in one line | Owns | Primary handoffs |
| --- | --- | --- | --- |
| `launch-manager` | Run ethical, well-prepared launches | `data/launch.json`, `content/launch/`, `strategy/launch-plan-30d.md`, runbooks | `social-writer`, `email-marketer`, `visual-designer` |
| `cro-copywriter` | Turn interest into action with honest copy | Landing/pricing/onboarding copy decks, hero variants | `growth-analyst`, `brand-editor`, `proof-steward` |
| `partnerships-manager` | Value-first partnerships and outreach | Partner shortlist, pitch templates, tracker | `email-marketer`, `proof-steward` |

### Quality gate
| Agent | Mission in one line | Owns | Can block |
| --- | --- | --- | --- |
| `brand-editor` | Final line edit for clarity, voice, platform fit; kills slop | Edited copy, change notes, voice consistency | Any copy that is unclear or off-voice until fixed |
| `proof-steward` | Truth and compliance gate for every claim | Claims table, verdict PASS / PASS WITH FIXES / FAIL | **Absolutely** any unverified or fabricated proof; publication stops on FAIL |

## 3. Shared rules (all agents)

1. **Load context first:** `fact-sheet.md` + `brand-kit.md` + relevant strategy/context file. Don't rely on memory across sessions.
2. **Paths:** everything lives under `marketing/` in the Raveproof repo (`C:\Users\azafi\projects\raveproof`). If your working directory is the parent `projects` folder, prefix with `raveproof/`. Never touch the product app (`src/`, `worker/`) unless explicitly asked by the human.
3. **Persist deliverables, not chatter:** write finished artifacts to their canonical file so the next agent can pick them up. Update JSON append-only; never delete other people's items.
4. **Status vocabulary:** `idea → briefed → draft → edited → proofed → visual → scheduled → published → repurposed → measured` (or `killed`). Never mark `published` unless a human actually published it.
5. **Evidence labels:** Observed / Reported / Inferred / Hypothesis. Never invent a number, quote, customer, price, or test result.
6. **Demo labels:** Fern & Field and Halcyon Studio are fictional. Label "demo workspace, fictional sample content" wherever they appear.
7. **One deliverable, one owner, one next action.** Finish every reply with files changed, claims needing proof, and recommended next agent.
8. **Human approval required for:** publishing/scheduling anything, sending any email/DM/outreach, changes to pricing or beta status, legal/compliance interpretations, product code changes.

## 4. Standard workflows (who → who)

### A. Weekly content engine (the core loop)
```
Signal (research-analyst / community-manager / growth-analyst)
  → content-director: weekly slate + briefs
    → seo-strategist (brief)  [if search-led]
      → longform-writer (pillar)
        → brand-editor → proof-steward
          → content-repurposer (waterfall)
            → social-writer + email-marketer + video-scripter
              → visual-designer (cards/carousels)
                → brand-editor → proof-steward
                  → human publishes (with UTM + alt text)
                    → community-manager engages
                      → growth-analyst: 7-day signal note
```
**RACI:** content-director A/R for the slate; marketing-director A for priorities; brand-editor & proof-steward R for gates; human A for publishing.

### B. Publish one blog article
`seo-strategist` brief → `longform-writer` draft (`marketing/content/blog/<slug>.md`) → `brand-editor` edit → `proof-steward` check → `visual-designer` OG/cover if needed → `content-repurposer` 10–14 derivatives → `content-director` schedule. Command: `/blog-post <topic>`.

### C. Social pack
`content-director` or human picks goal + pillar → `social-writer` writes 8–12 native posts → `visual-designer` renders cards → `brand-editor` → `proof-steward` → human schedules. Command: `/social-pack <goal/pillar>`.

### D. Launch moment
`marketing-director` sets launch goal/date → `launch-manager` builds asset checklist + runbook → content pod produces posts, emails, visuals, video cuts → `brand-editor` + `proof-steward` clear everything → `community-manager` runs replies → `growth-analyst` tracks UTM results and writes a post-launch review. Command: `/launch-war-room <moment>`.

### E. Landing/CRO experiment
`growth-analyst` + `research-analyst` identify leak + evidence → `cro-copywriter` writes a copy deck (current vs proposed) → `brand-editor` → `proof-steward` → human dev implements if copy-only or with `visual-designer` spec → `growth-analyst` measures. Command: `/landing-audit <page>`.

### F. Email sequence
`email-marketer` defines audience/trigger/goal → drafts sequence → `brand-editor` → `proof-steward` → human loads into sending tool and tests. Command: `/email-flow <goal>`.

### G. Weekly growth review
`growth-analyst` compiles scorecard/experiment decisions → `marketing-director` picks next 3 bets → routes briefs. Command: `/growth-review <data>`.

## 5. Rituals (calendar for a solo founder + AI team)

| Cadence | Ritual | Time | Inputs | Output |
| --- | --- | --- | --- | --- |
| Daily | **Listening & engagement** — 3–5 genuine replies, log signals/ideas | 20–30 min | Communities, replies, mentions | `marketing/data/signals.md` lines |
| Weekly (Mon) | **Editorial & growth stand-up** — pick theme, run content-week, choose bets | 45–60 min | Calendar, scorecard, signals | Week slate + briefs + experiment cards |
| Weekly (Wed/Thu) | **Production & gates** — drafts, cards, edit, proof | 60–90 min | Briefs | Approved assets ready to schedule |
| Weekly (Fri) | **Scorecard & retro** — numbers, lessons, kill/scale | 30 min | UTM + product metrics | Weekly review + updated experiments |
| Monthly | **Strategy & research refresh** — competitor check, ICP insight, pillar audit, refresh queue | 2 h | Research, analytics, sales convos | Updated master plan + next month's calendar |
| Quarterly | **Positioning & pricing review** — message tests, beta→billing readiness | Half day | All research + user interviews | Positioning/pricing decisions |

**Realistic solo capacity per week** (with AI doing first drafts): 1 pillar article (or 2 outlines), 1–2 carousels + 3–4 social cards, 8–12 social posts, 1 email/newsletter, 2 short-video scripts, 3–5 community replies/day. Scale volume only when quality holds.

## 6. Handoff contract (what every agent includes)

- **Goal & context loaded** (one line; list files read if needed)
- **Deliverable** (copy, brief, JSON, rendered files) at the canonical path
- **Decisions & trade-offs** (what was cut and why)
- **Claims / risks** (green/amber/red, or `[VERIFY]` placeholders)
- **Recommended next agent + acceptance criteria**

When an agent finds missing context, it should make a reasonable labelled assumption and continue rather than stall — except for facts (never assume facts about customers, stats or prices).

## 7. Conflict resolution & vetoes

- **Proof Steward veto is absolute** on claims/proof. A `FAIL` cannot be overridden by the Marketing Director or the human's urgency; it can only be cleared with evidence or a rewrite.
- **Brand Editor verdict** can be overruled only by `marketing-director` with a written reason; unresolved voice disputes go to `brand-strategist`.
- **Strategy disputes** are resolved by the Marketing Director, recorded as a dated line in `marketing/strategy/decisions.md`.
- **Competing channel demands** are ranked by the current quarter's primary goal in `master-plan.md`, not by loudest request.

## 8. How to run the team in OpenCode

- **Slash commands** (after the project `.opencode` is discovered):
  `/marketing-brief <request>` · `/content-week <focus>` · `/blog-post <topic>` · `/social-pack <brief>` · `/repurpose <source>` · `/email-flow <goal>` · `/video-script <idea>` · `/launch-war-room <moment>` · `/proof-check <file>` · `/growth-review <data>` · `/landing-audit <page>` · `/design-cards <brief>`
- **Natural language:** "Use the content-director subagent to plan next week." "Ask proof-steward to check `marketing/content/launch/product-hunt.md`." Main agents can launch subagents; each subagent runs in a fresh session and reads context from files.
- **No-subagent fallback:** if a session cannot launch subagents, ask the main agent to read the relevant agent file under `.opencode/agents/` and perform the roles sequentially, labelling each gate (`[brand-editor pass]`, `[proof-steward gate]`).
- **Discovery:** OpenCode reads project `.opencode` directories from the current directory upward. From the repo root (`raveproof/`) agents are auto-discovered. From the parent `projects/` folder, run `node marketing/tools/install-agents.mjs` once (and after edit) to sync them into `projects/.opencode/`.

## 9. Publish checklist (human final gate)

- [ ] `brand-editor` verdict: ship
- [ ] `proof-steward` verdict: PASS (or PASS WITH FIXES items applied)
- [ ] Facts match the fact sheet (price, limits, beta status, URLs)
- [ ] Demo brands labelled; no fake proof
- [ ] CTA link tested on mobile + UTM tags
- [ ] Alt text for visuals; accessible contrast
- [ ] One next action; owner assigned; status updated in data files
- [ ] Human presses publish

## 10. Decision log & health checks

- Append decisions to `marketing/strategy/decisions.md` (date · decision · why · owner).
- Monthly team health check: Which agents were actually used? Which outputs shipped? Which files are stale? Update roster or workflows accordingly. Kill any ritual that produces files nobody uses.
