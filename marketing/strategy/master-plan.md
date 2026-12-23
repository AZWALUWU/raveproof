---
title: Raveproof Marketing Master Plan (90 Days)
date: 2026-12-23
tags: [raveproof, marketing, strategy, master-plan]
status: active
---

# Marketing Master Plan — Dec 2026 → Mar 2027

**Owner:** `marketing-director` · **Approved by:** human founder · **Budget:** $0 cash (existing Cloudflare free tier + tools). **Status:** public beta; billing not wired; Pro features unlocked free.

---

## 1. Where we are (honest baseline, 2026-12-23)

| Asset | State |
| --- | --- |
| Product | Live at https://raveproof.app-test2.workers.dev — React 19 + Hono + D1 on Cloudflare Workers, tests green (21 unit, 155 integration, 63 prod smoke) |
| Proof in product | Two public demo walls + form (Fern & Field, fictional), one-click demo workspace (Halcyon Studio, fictional), embed demo, 4 themes |
| Content assets already built | Landing page, 28 product screenshots, 3 films (60 s promo, 27.5 s product film, 12 s vertical loop), README |
| Distribution | Public GitHub repo. **No email list, no social cadence, no SEO pages, no reviews/launch, no real customer proof yet** |
| Pricing/beta | Free $0; Pro $19/mo and Agency $49/mo listed but not charged; Pro-level features unlocked free during beta; Agency waitlist only |

**What the research says** (full sources in `marketing/research/`):
- The content/traffic winners in this category behave like **media products** — free tools, templates, comparisons, docs, original teardowns — not a blog with occasional product news (`research/raw/content-trends.md`).
- Distribution is **native-first**: outbound links are suppressed on major feeds, so the artifact must work on-platform (text, carousels, 20–45 s screen-led video) with demo links in bio/comment/reply.
- Buyers search in **jobs-to-be-done phrases**: how to ask for testimonials, what questions to ask, examples, alternatives — not "testimonial SaaS". Raveproof has no domain authority, so long-tail + product-led content is the winnable ground (`research/raw/audience-seo.md`).

---

## 2. The one constraint we are solving

> **Constraint: distribution and activation. Nobody knows Raveproof exists, and there is no real customer proof yet.**

We do not have a traffic problem we can optimize; we have a **discovery + trust-building** problem. Everything in the next 90 days either (a) creates compounding discoverable surface area, (b) gets real people to open the demo and start a wall, or (c) earns the first genuine customer stories we can use with consent. Product conversion optimization waits until we have enough traffic to learn from.

**North-star metric (beta):** **Activated workspaces per week** — a workspace that publishes a wall (or copies an embed) and has at least one approved testimonial. Because billing is off, activation and waitlist intent are the real signals, not revenue.

---

## 3. Strategic choices (and what we deliberately lose)

1. **Content engine as the backbone.** One recycled, multi-format pillar per week (brief → draft → edit → proof → visual → publish → repurpose). We trade "posting every day on every network" for one specific, useful idea that travels.
2. **Demo-first, not signup-first.** Cold traffic meets a working wall and fictional demo workspace (clearly labelled) before it ever sees a form. Product truth is the demo.
3. **Proof Without Bloat positioning.** We win on approval-first curation, clean one-line embeds, cookieless metrics, honest beta. We do not compete feature-for-feature with review suites.
4. **No fabricated proof, ever.** No fake logos, customers, testimonials, stats, urgency or awards. Honesty is a distribution strategy: build-in-public notes and real engineering decisions are the content competitors can't copy.
5. **Native distribution + genuine communities.** We earn attention in public by being useful and disclosing founder status. No bots, vote rings, mass DMs or scraped lists.
6. **$0 spend.** Effort, craft and consistency instead of paid reach. If we ever recommend spend, it is a clearly labelled experiment with a cap.

**We will not do (this quarter):** paid ads, cold email blasts, buying reviews/backlinks, SEO head-term vanity content, building a native integration marketplace, promising billing dates, or adding features to chase competitors.

---

## 4. Funnel & metric tree

```
DISCOVERY           INTEREST                 ACTIVATION                    RETENTION / INTENT
impressions          demo starts              workspace created             weekly active workspaces
site visits (UTM)    wall views in demo       form shared                   first approved testimonial
email signups        embed demo opens         wall published                embed copied
community replies    docs/tool reads         first testimonial approved    waitlist signups (Agency/Pro)
```

| Stage | Leading metric | Beta target (labelled hypothesis, review weekly) |
| --- | --- | --- |
| Discovery | Pieces published per week; non-brand impressions | 5 social posts + 1 pillar/week (ramp), 2 short videos/week |
| Interest | Demo starts per week; wall demo opens | 25+ demo starts/week by day 60 |
| Activation | New activated workspaces/week; first-time approvals | 5–10 activated workspaces/week by day 90 |
| Retention | Return use (dashboard visits by existing workspaces) | 2+ sessions in first 14 days for 40% of activated workspaces |
| Intent | Waitlist signups, replies, feedback interviews | 20 real conversations logged; 5 user interviews |
| Content | Saves, comments, profile→link clicks, email replies | Defined in `measurement.md`; directional for first 60 days |

All targets are **guesses to test**, not forecasts. Public product analytics are cookieless aggregate counters — we pair them with UTM links and a manual weekly tracking sheet (`measurement.md`). We do not have user-level analytics; we will say so.

---

## 5. Three phases

### Phase 1 — Days 0–30: Foundation & first launch wave
**Theme:** *Ship the engine, open the doors, learn what sticks.*
- Publish the Marketing OS (this repo's `marketing/` + `.opencode` agents), so every week starts from a calendar, not a blank page.
- Launch the **free Testimonial Questions Generator** (no signup) — top-ranked move in research. Utility first; soft demo CTA.
- **Product Hunt + directory wave** with the 27.5 s product film, 6 gallery images and honest maker comment. Aim for "useful launch", not leaderboard promises. (Product Hunt can be any week we're ready; the calendar angles it to week 2.)
- Start cadence: LinkedIn 3×/week (founder), X 2–3×/week, Instagram 1–2×/week (carousel + Reel), one newsletter every two weeks.
- Open **Show HN** technical post ("I built a testimonial tool on Workers + D1 with cookieless analytics, no cookies") and 2 value-first community posts (Indie Hackers + 1 relevant subreddit, rules permitting).
- First 10 genuine conversations: Indie Hackers, X builders, design/agency communities. Ask for feedback on the demo; never for upvotes.

**Exit criteria (week 4):** 4 pillar assets drafted/published, 20+ social items out, 1 launch executed with 0 policy violations, 10 feedback conversations, baseline numbers recorded.

### Phase 2 — Days 31–60: Compound the winning seams
**Theme:** *Double down where the first signal shows interest.*
- Publish pillar series: **Ask Better** (request templates + question generator), **The Embed & Privacy Guide**, **The Agency Proof Kit** (paths + waitlist).
- Weekly fictional-demo teardown **The Proof Lab** using Fern & Field / Halcyon Studio, always labelled.
- Partnerships: 10 targeted value-first pitches to agency owners, no-code builders, creator newsletters. Goal: 2 co-produced assets (template swap, guest post, or live teardown).
- SEO: publish 2 use-case pages + 2 comparison pages (spreadsheet/Google Forms, dated competitor comparison) and a glossary; add FAQs with real structured data plans.
- First podcast/community AMA or guest spot (small audience is fine) with clips repurposed.
- Start email list properly (demo-starts that check "send me updates" if wired, plus waitlist/lead magnet download via a simple opt-in link — do not collect emails without consent; until a form exists, point to repo/waitlist).

**Exit criteria (week 8):** 8+ long-form assets live, one channel shows repeatable saves/sends/clicks (3-week trend, not one spike), 2 partner assets shipped, 5+ real customer interviews (even from beta users), 20+ activated workspaces cumulative (target to verify).

### Phase 3 — Days 61–90: Turn signal into repeatable acquisition
**Theme:** *Keep what works, cut what doesn't, prepare for billing.*
- Kill the 2 weakest formats; double frequency on the top one.
- Publish first **real** customer story(s) with written consent (if none yet, remain in labelled fictional-demo + build-in-public mode; never fake).
- Case-study kit and a "State of Testimonial Pages" transparent micro-study if a real sample exists (at least 15 pages audited with a documented method; otherwise skip).
- Agency waitlist nurture + Pro "billing is coming" interest check (email body must say no date promised, no card, no lock-in).
- Refresh/update the 5 best posts with new data; build internal-link hub.
- Implement the highest-confidence landing/activation copy test from `growth-experiments.md`.

**Exit criteria (week 13):** A written 90-day review with leading indicator trends, 3 bets for next quarter, a documented content machine any single person can run in ≤8 focused hours/week.

---

## 6. Channel portfolio (ranked by expected leverage this quarter)

| Rank | Channel | Job | Cadence | First test / metric |
| --- | --- | --- | --- | --- |
| 1 | **SEO long-tail + free tool** | Compounding discovery | 1 pillar/week (weeks 1–8), then maintain | Non-brand visits, tool completions, demo clicks from content |
| 2 | **LinkedIn (founder-led)** | Trust, agency/coach reach | 3 text-first posts/week | UTM demo visits, saves, substantive comments |
| 3 | **Short vertical video** (Reels/TikTok/Shorts) | Reach + product demo | 2/week cut from real captures | Watch-through, bio/demo clicks (UTM) |
| 4 | **Email newsletter ("Proof Notes")** | Own the relationship | Every 2 weeks → weekly if reply rate holds | Click-to-demo, replies, unsubscribes |
| 5 | **X / build-in-public** | Peer distribution, dev ICP | 3–5 short posts/week + replies | Profile clicks, bookmarks, demo visits |
| 6 | **Launch moments** (PH, Show HN, dirs) | Burst + backlinks | 1 wave in phase 1, 1 in phase 2 | Referred visits, activation, feedback |
| 7 | **Communities** (IH, Reddit, Discords) | Listening + trust | 3–5 replies/day, 1 value post/week | Quality feedback, zero removals |
| 8 | **Partnerships / co-marketing** | Borrowed audience | 10 targeted pitches in phase 2 | Reply rate, co-authored assets, Agency waitlist |
| 9 | **Instagram carousels** | Save-worthy proof education | 1–2/week | Sends, saves, link-in-bio clicks |
| 10 | **YouTube long-form** | Depth + SEO | 1/month starting phase 2 | Avg view duration, demo UTM |

**Channel hypothesis to test first:** LinkedIn + SEO long-tail will convert best for agencies/coaches; vertical video + X for indie founders. Record in `growth-experiments.md`.

---

## 7. Content engine summary

- **Pillars (4 core + supporting):**
  1. **Ask Better** — how to ask for testimonials, questions, scripts, examples, consent.
  2. **Proof Without Bloat** — category POV, approval-first, calm software, honest beta.
  3. **The Proof Lab** — teardowns and before/after of clearly labelled fictional demos + real opt-in pages later.
  4. **One Line Embed** — product craft: embeds, Shadow DOM, themes, cookieless measurement, build notes.
  *(Supporting: Agency Proof Ops, Local Proof, Beta Notes.)*
- **Mix:** 60% durable/useful, 25% POV/build-in-public, 15% product/launch.
- **Waterfall:** each pillar → 2 LinkedIn posts + 1 carousel outline, X thread/posts, 1 Instagram carousel + 1 Reel script, newsletter blurb, 1 community discussion starter, 1 short video = 10–14 derivatives over 10–14 days.
- **Gates:** `brand-editor` → `proof-steward` (veto) before any publish. Full details in `content-strategy.md` and `.opencode/skills/content-engine/SKILL.md`.

---

## 8. Measurements & rituals

- **Daily (20–30 min):** 3–5 genuine community replies + log any signal in `data/signals.md`.
- **Monday (45–60 min):** pick week's pillar + theme, run `/content-week`, set the week's 3 bets.
- **Wednesday (60–90 min):** production + gates.
- **Friday (30 min):** `/growth-review` with real numbers recorded this week (or `TBD` — never invented).
- **Monthly (2 h):** research refresh, refresh queue, kill/scale review. Decision log updated.
- First 90 days weekly tracking lives in `marketing/strategy/measurement.md`; experiments in `growth-experiments.md`.

---

## 9. Risks & mitigations

| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Content volume outruns quality / AI slop | High | One pillar/week max; gates; kill any format with no signal after 4 tries |
| No real customer proof for months | Medium | Built-in honesty angle: labelled fictional demos + build-in-public + product craft. Never fake; collect consent early |
| Pricing confusion during beta | Medium | `fact-sheet.md` phrasing everywhere; `proof-steward` checks every mention; pricing-block tests |
| Product Hunt/community rules violation or backlash | Medium | Launch runbook; no upvote asks/incentives; disclose maker status; valuable standalone posts |
| Solo-founder bandwidth | High | 8 focused hours/week ceiling; repurposing waterfall; templates; skip channels that don't earn their time |
| Google algorithm/AI search shifts traffic | Medium | Own the email list + community; native content; don't depend on one channel |
| Demo walls perceived as real customers | Medium | Persistent "fictional demo brand" labels on every wall/caption/screenshot used in marketing |
| ISP/domain friction for Indonesian/local audience? | Low | Test all links on mobile; hosted wall works on any connection; use canonical URLs only |

---

## 10. Definition of success for day 90

Not follower count. Success is:
1. **A running machine:** 12 weekly cycles completed with briefs, drafts, gates, visuals and measured outcomes — runnable by one human + AI team in ≤8 h/week.
2. **Compounding surface:** 12+ long-form or free-tool assets live and indexable, 1 free tool, 40+ native social assets, 4+ email flows, 8+ video scripts/renders, 30+ rendered visuals.
3. **Signal:** at least one channel with a rising 3-week trend in demo clicks/UTM visits, 20+ genuine feedback conversations, 5+ user interviews, and real activated-workspace numbers (whatever they are — reported honestly).
4. **Trust:** zero fabricated claims shipped, demo labels everywhere, a decision log and a content library any collaborator can pick up.

---

*Change control: material strategy changes go through `marketing-director`, are dated in `decisions.md`, and update this file. Next scheduled review: after Phase 1 (day 30).*
