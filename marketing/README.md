# Raveproof Marketing OS

**The AI marketing team and content engine behind Raveproof — the testimonial tool that sells, minus the bloat.**

> **Marketing HQ dashboard:** <https://raveproof-hq.app-test2.workers.dev> (noindex, no trackers, self-contained)
> **Live product:** <https://raveproof.app-test2.workers.dev> · **Free tool:** <https://raveproof.app-test2.workers.dev/tools/testimonial-questions/>
> **Repo:** <https://github.com/AZWALUWU/raveproof>

This folder is a complete, working marketing department for a solo founder: **18 OpenCode agents**, **10 reusable skills**, **12 slash commands**, research with receipts, a positioning + claims system, a 90-day content calendar, a launch room, a ready content library, a visual card studio, and this dashboard.

It is built on one belief: **content is the backbone, and honesty is the moat.** No fabricated customers, logos, quotes, stats or urgency. Demo brands (Fern & Field, Halcyon Studio) are fictional and labelled everywhere. Public beta status is stated exactly as it is: Pro-level features unlocked free while billing isn't wired, no card, no billing date promised, Agency is waitlist-only.

---

## 1. What’s inside (and where)

```
.opencode/                        OpenCode project definitions (discovered from the repo root)
  agents/                         18 agents: marketing-director, content-director, proof-steward, …
  commands/                       12 slash commands: /marketing-brief, /content-week, /blog-post, …
  skills/                         10 skills: content-engine, proof-review, visual-card-studio, …
marketing/
  README.md                       this file
  context/                        fact-sheet.md (claims ledger) · brand-kit.md · message-house.md · personas.md
  research/
    README.md                     synthesis + 10 findings + source quality log
    raw/                          competitors.md · content-trends.md · launch-distribution.md · audience-seo.md
  strategy/
    master-plan.md                90-day plan: constraint, north star, 3 phases, channel portfolio, risks
    content-strategy.md           pillars, series, formats, weekly engine, 90-day overview, kill/scale rules
    seo-aeo-strategy.md           clusters, brief formula, on-page template, AEO/GEO playbook
    launch-plan-30d.md            Product Hunt/Peerlist/Show HN/directory runbook + incident playbook
    battlecards.md                internal competitive cards (dated, sourced) + "why not just…" lines
    measurement.md                north star, metric tree, UTM taxonomy, weekly scorecard, data sources
    growth-experiments.md         13 experiment cards with decision rules (status: proposed)
    team-operating-system.md      18-agent roster, org chart, workflows, rituals, handoff contract, vetoes
    decisions.md                  dated decision log
  data/                           the structured content system (valid JSON, no invented metrics)
    calendar.json                 13 weeks · 102 items · W1–W5 tied to written assets
    social.json                   33 platform-native posts/threads/carousels (LinkedIn 10, X 9, IG 8, Threads 4, Reddit 2)
    emails.json                   12 emails in 4 sequences (welcome-beta, launch, agency-waitlist, Proof Notes)
    videos.json                   10 scripts: short-form, product tour, existing-render reuse
    cards.json                    22 social card definitions (5 formats)
    launch.json                   platforms, rules, checklists, UTM links, empty results section (to fill with real data)
    scorecards.md                 weekly scorecard template + W0 baseline (all zeros)
    signals.md                    listening log template + queue
  content/
    blog/                         7 full article drafts (~11.5k words)
    templates/                    3 reusable lead magnets: request scripts, consent checklist, proof page audit
    launch/                       product-hunt.md · show-hn-peerlist-ih.md · reply-bank.md · outreach.md
    community/                    engagement-plan.md · ugc-log.md
    repurposing/                  testimonial-questions.md · anatomy.md (worked waterfalls)
  studio/                         card.html · card.css · render-cards.mjs (deterministic HTML → PNG renders)
  assets/social/                  22 rendered PNGs + captions.md (captions & alt text for every card)
  hq/                             template.html · thumbs/ (520px JPEG previews)
  hq-site/                        generated deployable dashboard (index.html self-contained + thumbs + fonts + wrangler.jsonc)
  tools/
    qa.mjs                        data/schema/asset/claims QA (run before publishing or committing)
    build-hq.mjs                  builds hq-site/index.html from data + template + agent files
    utm.mjs                       UTM link builder CLI
    install-agents.mjs            syncs .opencode into the parent projects/ workspace
public/tools/testimonial-questions/   the live free tool (browser-only, no signup, no network calls, nothing stored)
docs/tool-testimonial-questions*.png   live screenshots of the free tool
docs/hq-*.png                     live screenshots of Marketing HQ
```

**Inventory (2026-12-23):** 18 agents · 10 skills · 12 commands · 4 research reports · 7 long-form drafts (11,459 words) · 3 templates · 33 social posts · 12 emails (4 sequences) · 10 video scripts · 22 rendered cards · 13-week calendar (102 slots) · 13 experiment cards.

---

## 2. The AI marketing team (18 agents)

| Group | Agents | Job |
| --- | --- | --- |
| **Command** | `marketing-director` (primary) | Diagnoses the constraint, routes work, runs the weekly loop, owns `decisions.md`, final QA |
| **Strategy & insight** | `brand-strategist`, `research-analyst`, `growth-analyst` | Positioning, message house, evidence-led research, funnel metrics and honest experiments |
| **Content engine (backbone)** | `content-director` (primary), `seo-strategist`, `longform-writer`, `social-writer`, `email-marketer`, `video-scripter`, `visual-designer`, `content-repurposer`, `community-manager` | Briefs → pillar drafts → edit/proof → visuals → native derivatives → community engagement |
| **Growth & launch** | `launch-manager`, `cro-copywriter`, `partnerships-manager` | Launch runbooks, landing/pricing/onboarding copy decks, value-first outreach |
| **Quality gate** | `brand-editor`, `proof-steward` | Line edit for voice/anti-slop; **absolute veto** on claims and proof |

Every agent reads `context/fact-sheet.md` + `brand-kit.md` first. Paths in prompts work from `raveproof/` and are prefixed with `raveproof/` when the session runs from the parent `projects/` folder.

### Run it in OpenCode

```bash
cd C:\Users\azafi\projects\raveproof
opencode
```

Then use slash commands (or plain language):

| Command | What it does |
| --- | --- |
| `/marketing-brief <request>` | Route any request through the Marketing Director and specialist team |
| `/content-week <focus>` | Plan and produce the next content week from the calendar |
| `/blog-post <topic>` | SEO brief → draft → edit → proof → publish-ready article |
| `/social-pack <brief>` | Platform-native LinkedIn/X/Instagram/Threads pack |
| `/repurpose <source>` | 10–14 asset waterfall from one pillar |
| `/email-flow <goal>` | Sequence with subjects, preheaders, deliverability notes |
| `/video-script <idea>` | Timed shot list built from real Raveproof captures |
| `/launch-war-room <moment>` | Launch assets, runbook, reply scripts, tracker |
| `/proof-check <file>` | Run the claims/proof gate on any asset |
| `/growth-review <data>` | Weekly scorecard, funnel diagnosis, next 3 bets |
| `/landing-audit <page>` | Conversion copy audit + rewrite deck + experiment cards |
| `/design-cards <brief>` | Design, render and inspect social cards via the studio |

**From the parent `projects/` folder:** run `node marketing/tools/install-agents.mjs` (from `raveproof/`) once — or after editing agents — to sync the OpenCode definitions into `projects/.opencode/`.

**If subagents can’t be launched in a session:** ask the main agent to read `.opencode/agents/<role>.md` and perform the roles sequentially, labelling the gates it performed (`[brand-editor pass]`, `[proof-steward gate]`).

---

## 3. How the weekly loop runs

1. **Monday — Signal & slate.** Read `data/signals.md`, `data/scorecards.md`, the calendar week. Pick one pillar + theme. Run `/content-week`.
2. **Mon–Tue — Pillar & derivatives.** Writer drafts the pillar; repurposer extracts 5–9 atoms; social/email/video writers adapt them natively (see `content-strategy.md` §7 and the two worked waterfalls in `content/repurposing/`).
3. **Wednesday — Visuals.** Update `data/cards.json`, render with `render-cards.mjs`, inspect PNGs for overflow/contrast/labels (`visual-card-studio` skill).
4. **Thursday — Gates.** `brand-editor` edits; `proof-steward` checks every claim (fact sheet + claims ledger). FAIL stops the line.
5. **Friday — Human publishes; measure.** A human presses publish/send. Update statuses; fill `data/scorecards.md` with real numbers or `TBD`; log decisions.

**Status vocabulary:** `idea → briefed → draft → edited → proofed → visual → scheduled → published → repurposed → measured` (or `killed`). Never mark `published` until a human actually publishes. In the current library, **`proofed`** = desk-checked copy with a rendered card or text-only format; **`visual`** = rendered visuals exist. Emails are **`draft`** because no sending tool/list exists yet.

---

## 4. Running the tools

All commands run from the repo root (`raveproof/`). Node 22+.

```bash
# 1. Validate the whole marketing system (run before every commit / publish)
node marketing/tools/qa.mjs

# 2. Re-render social cards after editing marketing/data/cards.json
#    Needs a Playwright Chromium + playwright-core/playwright (or set CHROME_PATH & PLAYWRIGHT_PATH).
node marketing/studio/render-cards.mjs
node marketing/studio/render-cards.mjs --only w01-tool-cover,launch-cover

# 3. Build the Marketing HQ dashboard (self-contained single HTML)
node marketing/tools/build-hq.mjs

# 4. Deploy HQ (separate static-assets Worker, free tier, noindex)
npx wrangler deploy -c marketing/hq-site/wrangler.jsonc

# 5. Build a UTM link
node marketing/tools/utm.mjs linkedin social w02-launch-proof-without-bloat w02-li-01
node marketing/tools/utm.mjs producthunt launch w02-launch-proof-without-bloat ph-listing /embed-demo

# 6. Sync agents/commands/skills into the parent workspace
node marketing/tools/install-agents.mjs
```

**`qa.mjs` checks:** JSON validity; required fields; duplicate IDs; valid statuses; email unsubscribe placeholder; video shot completeness; every card PNG exists and matches its declared dimensions; 13-week calendar span and draft paths; launch platforms; `.opencode` roster counts; local path references in docs exist; and a banned-claims scan over all publishable copy (free forever, trusted-by counts, GDPR/CCPA claims, "unlimited" plans, security superlatives, script-size claims, guaranteed outcomes, multiplier promises, replacement claims, billing-date promises, "no cookies anywhere", AI-written reviews). The scanner understands simple negations (e.g. "not free forever") and skips the internal fact sheet.

**The QA script is a smoke alarm, not the gate.** A human + `proof-steward` still checks every number, competitor claim, demo label and link before publishing.

---

## 5. Truth & compliance rules (short version)

- **Claims ledger** lives in `context/fact-sheet.md`: GREEN (verifiable product facts), AMBER (needs date/source/qualifier), RED (never publish). If it isn't in the product or the fact sheet, it doesn't ship.
- **No fabricated proof, ever:** no fake customers, logos, quotes, ratings, counts, revenue, awards or "trusted by N". Fern & Field and Halcyon Studio are **fictional demo brands**; label them "demo workspace, fictional sample content" in every screenshot, caption, film and post.
- **Beta status is exact:** Free $0 plan (1 wall, 1 form, 25 testimonials, Daylight). During public beta every workspace gets Pro-level features/limits unlocked free (5 walls/forms, 250 testimonials, Midnight + Editorial, video links, hide branding, CSV/JSON export) while billing isn't wired. No card. Listed prices when billing opens: Pro $19/mo, Agency $49/mo (25 walls/forms, 2,000 testimonials, Sunset; **waitlist only**). No billing date promised; never "free forever", "locked in" or "grandfathered".
- **Safety/privacy wording:** public walls and embeds use cookieless aggregate counts only (wall views, widget loads, CTA clicks, form views, form submits, conversion) — no cookies, per-visitor identifiers or third-party ad trackers **on those surfaces**. The dashboard uses a session cookie for auth. Never claim "GDPR compliant", "CCPA compliant", "unhackable", "no cookie banner needed", or a script kB size.
- **Video** = YouTube/Vimeo links on Pro (unlocked in beta); no native recording, upload or transcription. **No** Google/Trustpilot import, API, Zapier/webhooks, team seats or client logins today.
- **Third-party statistics** only with source name, year, exact figure and link (e.g. BrightLocal Local Consumer Review Survey 2026, FTC 16 CFR Part 465 2024). **Competitor claims** only from their own current page, dated, linked and cleared by `proof-steward`; status quo comparisons first.
- **Community & outreach:** no upvote asks, vote rings, incentivised reviews, fake accounts, mass DMs, scraped lists, or drive-by Reddit/IH posts. Read each platform's rules before launch day; ask for feedback, not favours.
- **Human approval required** for publishing, sending, pricing/beta changes, legal calls and product code. The AI team proposes; the founder ships.

More detail: `context/fact-sheet.md` (claims ledger + rewrites), `context/brand-kit.md` (voice + lexicon + visual system), `context/message-house.md` (pillars, persona angles, objection matrix), `content/launch/reply-bank.md`.

---

## 6. Honest status & open gaps (as of 2026-12-23)

**Shipped / ready**
- 18 agents, 10 skills, 12 commands live in `.opencode/` (synced to the parent workspace).
- Research: competitor landscape (13 products priced, verified 23 Dec 2026), content engines 2026 (12 teardowns, 50 hooks, channel playbooks), launch & distribution rules + 30-day plan, audience/search notes.
- 7 full article drafts, 3 templates, 33 social posts, 12 emails, 10 video scripts, 22 rendered cards with captions + alt, 13-week calendar, 13 experiment cards.
- Free **Testimonial Questions Generator** live at `/tools/testimonial-questions/` — browser-only, no signup, no network calls, nothing stored (tested live on desktop + mobile).
- **Marketing HQ** live at <https://raveproof-hq.app-test2.workers.dev> (noindex; static assets only).

**Not done yet — on purpose or waiting on the human**
- **Nothing has been published or sent** from this library: no social posts, no emails (no email tool/list exists), no Product Hunt page, no directory submissions, no outreach. `data/launch.json`, `data/scorecards.md` and `data/signals.md` start empty/zero — they must be filled with real data only.
- **No marketing website/blog routes exist** for the 7 article drafts. `public/tools/testimonial-questions/` is the only marketing page on the app Worker. Publishing articles requires a host (custom domain / static site recommended before serious SEO).
- **`audience-seo.md` is a partial synthesis** (the dedicated research pass hit a usage limit). No keyword volumes or SERP positions were collected; search clusters and personas are **labelled hypotheses** until Search Console data and real interviews exist. `personas.md` contains no invented customer quotes.
- **No analytics tool** on the app or marketing pages, **no Search Console verification**, **no social accounts/cadence started**, **no email platform**.
- **HQ** is `noindex` and built from local data; re-run `build-hq.mjs` after changing data/template, then redeploy. Its images are 520px JPEG previews; full-res PNGs stay in `marketing/assets/social/` and the repo.
- **AI-generated visuals:** none used — all cards are deterministic HTML/CSS renders using the brand fonts; demo screenshots are real captures of the fictional demo data.
- **Product copy/landing tests** in `growth-experiments.md` and `cro-copywriter` decks are proposals only; no product code was changed for marketing beyond adding the static free tool.

---

## 7. Source notes & upkeep

- Research files are point-in-time (**23 Dec 2026**). Re-verify competitor prices/features, platform rules, BrightLocal/FTC sources and Google guidance before public use (next quarterly refresh: **23 Mar 2027**). Blocked/unverified sources are listed in `research/README.md`.
- If pricing, limits or beta status change: update `marketing/context/fact-sheet.md` **first**, then `data/cards.json`, `data/social.json`, `data/emails.json` copy, re-render cards (`captions.md` updates), rebuild HQ, and run `qa.mjs`.
- Calendar: W1 starts **Mon 4 Jan 2027**; Product Hunt anchor **Wed 13 Jan 2027** (3:01 PM WIB / 12:01 AM PT). Shift whole weeks if launch timing changes; keep sequences intact.
- Fonts (Fraunces + Inter, OFL) are shared from `videos/fonts/`; HQ has copies in `marketing/hq-site/fonts/`.

*No secrets, tokens, API keys or customer PII belong anywhere in `marketing/`. Consent logs with real names stay in a private sheet, not the repo.*
