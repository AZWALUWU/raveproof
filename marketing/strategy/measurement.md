---
title: Raveproof Marketing Measurement & UTM Playbook
date: 2026-12-23
tags: [raveproof, marketing, analytics, measurement, utm]
status: active
---

# Measurement & UTM Playbook

**Honest constraint:** Raveproof has no web analytics tool wired, no billing, and no user-level tracking. Product analytics are **cookieless aggregate per-workspace counters** (wall views, widget loads, CTA clicks, form views, form submits, conversion). All marketing attribution is **directional** — UTM-tagged links + manual counts + product aggregate snapshots + qualitative replies. We say "associated with", not "caused by", and we never invent data.

## 1. Metric tree

```
Awareness              Interest                    Activation                    Intent / Retention
─────────              ────────                    ──────────                    ───────────────────
impressions (native)   sessions on app (UTM)        new workspaces (count)       waitlist leads (Agency/Pro)
tool sessions          demo wall views              forms created/shared         reply-rate / inbound
email subscribers      demo starts (POST /demo)     first testimonial pending    retention: workspace active in week 2+
community replies      embed demo opens             first testimonial approved   qualitative: "would be sad without it"
                                                    wall published
                                                    embed copied (manual/UGC)
```

**North star (beta):** activated workspaces per week = workspace that has ≥1 approved testimonial **and** a live wall (or embed). We can't query this without product instrumentation; until a lightweight internal report exists, the founder counts it weekly from D1/dashboard (never share user PII publicly).

**Primary funnel metrics and definitions:**

| Metric | Definition | Source | Available today? |
| --- | --- | --- | --- |
| Demo starts | Successful `POST /api/auth/demo` (demo workspace created) | Worker logs / D1 demo users (count only) | Manual count |
| New workspaces | Registered non-demo workspaces | D1 count | Manual |
| Activation | Workspace with ≥1 approved testimonial and ≥1 wall created (or embed copied) | D1 query / dashboard | Manual / recommend internal report |
| First approval time | Time from signup or demo start to first `approve` | D1 timestamps | Manual |
| Wall views / widget loads | Cookieless aggregate counters | Dashboard analytics | Yes (per workspace) |
| CTA clicks | Cookieless counter from wall/embed CTA button | Dashboard analytics | Yes (per workspace) |
| Form conversion | form submits ÷ form views (aggregate) | Dashboard analytics | Yes (per workspace) |
| Waitlist leads | `POST /api/leads` (Agency/Pro) | D1 leads table | Manual |
| UTM sessions | Visits to tagged marketing URLs | Server logs or self-hosted analytics (not yet installed) | **No — gap** |

**Open instrumentation gap:** no site analytics and no automated funnel report. Options to decide after 90 days: Cloudflare Web Analytics (cookieless, free), a simple D1 admin count view, or Wrangler logs sampling. Until then, the weekly sheet relies on GitHub/D1 counts + product dashboard snapshots + email/platform native analytics. Do **not** add trackers to public walls/embeds.

## 2. UTM taxonomy (mandatory)

All marketing links to the app use:

```
https://raveproof.app-test2.workers.dev/?utm_source=<source>&utm_medium=<medium>&utm_campaign=<campaign>&utm_content=<asset_id>
```

| Parameter | Values (lowercase, kebab-case) |
| --- | --- |
| `utm_source` | `linkedin`, `x`, `instagram`, `newsletter`, `reddit`, `indiehackers`, `hackernews`, `producthunt`, `github`, `community`, `partner`, `email-waitlist`, `qr` |
| `utm_medium` | `social`, `social-organic`, `email`, `community`, `launch`, `referral`, `newsletter`, `bio` |
| `utm_campaign` | The week/pillar slug, e.g. `w01-testimonial-questions`, `w02-launch-proof-without-bloat`, `evergreen-embed-guide` |
| `utm_content` | Asset ID from `data/social.json` / `data/emails.json`, e.g. `li-01`, `x-thread-01`, `nl-01`, `c-01` |

**Rules:**
- Instagram/TikTok bio links can't vary per post → use a single link-in-bio landing page (a simple Marketing HQ page once deployed) with tracked outbound buttons, and a `utm_source=instagram&utm_medium=bio&utm_campaign=evergreen` default.
- Social posts without clickable links (LinkedIn text posts, X non-Premium suppression, Reddit text posts) use the link in **first comment / bio / reply**, still tagged.
- Keep one canonical link builder: `marketing/tools/utm.mjs` (CLI: `node marketing/tools/utm.mjs linkedin social w02-launch-proof-without-bloat li-02 /w/fern-and-field`).
- Never use UTMs on internal links inside the app (breaks sessions/analytics).
- Shorten nothing that strips params; no link shorteners that hide destinations.

## 3. Weekly scorecard (fill every Friday — `TBD` is allowed, invented numbers are not)

Copy this table to `marketing/data/scorecards.md` weekly or log in HQ. Values are directional.

```
Week: W__  (Mon date – Sun date)     Theme: ____      Filled by: ____
─────────────────────────────────────────────────────────────────────────
DISCOVERY
 Posts published (social): __  Pillars: __  Videos: __  Newsletter/email: __
 Non-brand search clicks / impressions (Search Console, if verified): __ / __
 Tool sessions (if live): __
 Email subscribers (total, +new): __

INTEREST (UTM + native platform analytics)
 Site sessions from marketing links (manual/log/manual tool): __
 Demo wall views (demo wall analytics or count): __
 Demo starts (manual count): __
 Embed demo opens: __
 Profile/bio link clicks: LinkedIn __  X __  IG __

ACTIVATION
 New registered workspaces: __
 Activated workspaces (approved + wall): __
 Forms shared? (qualitative): __
 Embeds copied? (qualitative): __
 Waitlist leads (Agency / Pro): __

CONTENT SIGNAL (by platform)
 LinkedIn: impressions __  reactions __  comments __  saves __
 X: impressions __  bookmarks __  profile clicks __
 Instagram: reach __  saves __  sends __  watch-through __
 Community: replies __  useful feedback threads __
 Email: open rate __ (tool-dependent)  clicks __  replies __  unsubscribes __

QUALITATIVE
 Best comment/DM/email of the week (verbatim with source, no PII): ____
 3 feedback themes: ____
 Bugs or trust issues reported: ____

DECISIONS FOR NEXT WEEK
 Keep: ____   Change: ____   Kill: ____
```

**Baseline (Week 0, 2026-12-23):** all acquisition numbers start at **0 / not measured** (no marketing published yet). Do not backfill "historical" data. First real scorecard covers W1 (Jan 4–10, 2027).

## 4. What each data source can and can't tell us

| Source | Tells us | Does not tell us |
| --- | --- | --- |
| Raveproof dashboard analytics | Per-workspace aggregate wall views, widget loads, CTA clicks, form views, form submits, conversion (cookieless) | Who the visitor is, where they came from, cross-day journeys, other tools |
| `POST /api/auth/demo` count | Demo starts | What the visitor did inside, intent |
| D1 counts | Workspaces, testimonials by status, leads | Attribution to channel unless asked on signup (not currently) |
| Platform native analytics | Views, saves, comments, follows | Click accuracy, true conversions |
| UTM on our links | Referrer source of a click on the app | Whether they later converted (no user-level linking) |
| Manual notes/interviews | Motivation, objections, language | Statistical significance |
| Email tool (when wired) | Opens/clicks | Whether email caused activation |

**No user-level attribution exists.** If we add a "How did you hear about us?" optional field at signup, that would be self-reported attribution — label it as such.

## 5. Leading indicators & healthy ranges (hypotheses to calibrate)

Because volume will be tiny for 60+ days:
- Track **inputs first**: posts shipped, pillars shipped, replies made, interviews booked. If inputs miss, don't over-read outputs.
- Judge creative by **relative signal across assets** (e.g., saves per reach; comments per post; demo clicks per UTM link) rather than absolute thresholds.
- Judge channels on **3-week rolling trends**; one launch spike is not a trend.
- Define "clean signal" as ≥14 days of data and at least 3 comparable posts; anything less is "too early".
- Sample math: 2 signups vs 5 signups is noise (n≈small). Write "2 vs 5, n=12 visits, directional only", never "150% lift".

## 6. Snapshot checklist (weekly, 10 min)

1. Open landing page analytics? (Not yet installed → skip with note.)
2. Record product/D1 counts (workspaces, approved testimonials, walls, waitslist).
3. Pull platform native numbers from weekly publishing sheet.
4. Log best conversation + 3 themes in `data/signals.md`.
5. Update experiment cards with any n and decision date.
6. Decide next week's #1 bet before Monday.

## 7. Data hygiene & privacy

- Never put names, emails, handles, testimonial text or PII from real users into public files or screenshots without written consent.
- Never publish revenue/usage numbers unless founder approves and they are accurate.
- Demo data is fictional; label it in any report or screenshot.
- Don't add third-party ad pixels or trackers to public walls/embeds. If we install analytics on the marketing site, choose aggregate/cookieless by default and update this doc.
- Delete any accidental scraped list immediately; no cold lists.

## 8. Reporting cadence

| Cadence | Output | Owner | File |
| --- | --- | --- | --- |
| Weekly (Fri) | Filled scorecard + 3 insights + next 3 bets | `growth-analyst` | `data/scorecards.md` + decision log |
| Monthly | Channel/format performance, refresh queue, experiment results | `growth-analyst` + `content-director` | `strategy/decisions.md` updated |
| Day 90 | Quarter review, kill/scale, next 90-day plan | `marketing-director` | `strategy/decisions.md` + master plan update |

*If a scorecard field can't be filled with real data, write `TBD` and add the missing instrumentation to the data-gap list. Honest blanks beat fake precision.*
