---
title: Raveproof 30-Day Launch Plan & Runbook
date: 2026-12-23
tags: [raveproof, marketing, launch, product-hunt, runbook]
status: active
---

# 30-Day Launch Plan & Runbook

**Owner:** `launch-manager` · **Anchor:** **Product Hunt — Wednesday 13 January 2027**, 12:01 AM PT (3:01 PM WIB); ends 2:59 PM WIB Thu 14 Jan. **Budget:** $0. **Goal:** real feedback + first activated workspaces, not a vanity leaderboard.

Full source notes and verified platform rules: `marketing/research/raw/launch-distribution.md` (platform pages fetched 23 Dec 2026 — **re-check rules on launch day**). Tracker: `marketing/data/launch.json`. Launch assets: `marketing/content/launch/`.

---

## 1. Rules that cannot be broken

| Platform | Must | Must not |
| --- | --- | --- |
| Product Hunt | Personal account (verified email, real name/photo); maker can self-hunt; ask for **feedback**; answer every comment; schedule in advance | Ask for upvotes (public or DM); upvote-gated giveaways/contests; pay for votes; fake accounts; mass/copy-paste DMs; lead with a waitlist product (Agency is secondary, product is live) |
| Peerlist Launchpad | Individual verified profile; project added; launch Monday weekly window; answer comments | DM strangers launch links; over-share launch links; ask for upvotes; SEO-agency launches on clients' behalf |
| Hacker News (Show HN) | Something usable now, non-trivial, personal; founder present; title begins "Show HN"; plain honest first comment | Marketing language; soliciting upvotes/comments; delete-and-repost; AI-generated copy |
| Reddit | Read each subreddit's live rules first; participate genuinely with account history; disclose founder; value-first | Drive-by link posts; fake stories/accounts; vote manipulation; stale rule assumptions (rules returned 403 to our fetch) |
| Indie Hackers | Story-first: what, why, numbers, lessons, open question | "Check out my tool" with no context |
| Directories | Follow free-path requirements exactly (e.g., Fazier free requires a homepage/footer backlink; only add if acceptable) | Paid placements at $0; fake awards; claiming "featured" unless verified |

**Always:** label Fern & Field and Halcyon Studio as fictional demo content in gallery captions, comments, posts. State public beta status (Pro unlocked free, billing not wired, Agency waitlist). Test every link on mobile. Use UTM tags on outbound links to the app.

**Never say:** "no cookies anywhere" (dashboard auth uses cookies — say "no cookies or trackers on public walls and embeds"), "GDPR/FTC compliant", "unlimited", "free forever", "trusted by N", "Agency plan available now".

---

## 2. Launch rhythm (Dec 24 → Jan 22)

Detailed day-by-day is in `raw/launch-distribution.md` §7. Summary aligned to the content calendar:

### Phase A — Prep (Dec 24 → Jan 3, before W1)
- [ ] Create/verify Product Hunt personal profile; start draft (tagline, 1270×760 gallery, 240×240 logo, 27.5 s product film, 60 s promo optional, ≤500-char description, Maker comment ≤5,000 chars).
- [ ] Complete Peerlist profile verification; add Raveproof project.
- [ ] Submit **Uneed free queue** (≥50 days out) and **Startup Stash free application** (editorial, can take weeks).
- [ ] Read live rules of 2–3 candidate subreddits; begin genuine participation (no links).
- [ ] Build a 50-person warm list (makers, coaches, freelancers, agencies, local studios) with one line each on why they fit. No scraped lists.
- [ ] Set up tracking sheet (scorecard Week 0 baseline = zeros; UTMs via `marketing/tools/utm.mjs`).
- [ ] Check Product Hunt gallery/image requirements on the live help pages; prepare 1270×760 crops from `docs/` and `marketing/assets/social/` (see `content/launch/`).

### Phase B — Feedback before launch (W1–W2, Jan 4–10)
- [ ] Send 10–20 warm, feedback-only messages (template in `content/launch/outreach.md`); offer to set up a demo wall; never ask for upvotes.
- [ ] Offer the new **Testimonial Questions Generator** (`/tools/testimonial-questions/`) as the free utility in W1 content.
- [ ] Submit Fazier Basic + TinyLaunch Standard Free **only if** the free requirement (e.g., footer backlink/badge) is acceptable; otherwise skip.
- [ ] Collect 3–5 real feedback conversations; log in `data/signals.md`; fix only the top 3 clarity blockers.
- [ ] Ask 2–3 happy testers for written permission to quote feedback (consent template in `content/launch/outreach.md`); publish only consented words.
- [ ] Publish W1 pillar + tool + first social pack (calendar W1).
- [ ] Dry run (Jan 10): PH page, Peerlist, videos, links, UTMs, demo workspace, reply bank.

### Phase C — Launch week (Jan 11–17)
- [ ] **Mon Jan 11:** Peerlist Launchpad launch (week window). Share 12 s vertical loop; invite feedback in comments.
- [ ] **Tue Jan 12:** Final PH checks; heads-up only to people who explicitly asked; sleep.
- [ ] **Wed Jan 13 (WIB):**
  - 14:30 — open PH page, Maker comment, UTM links, reply bank.
  - 15:01 — live; pin Maker comment; reply to first comments.
  - 15:00–23:00 — reply within 15 min; ~21:00 share one X/LinkedIn post with PH link asking for feedback (no upvote ask).
  - 03:00–14:59 Thu — cover US morning/afternoon; log every question/bug.
- [ ] **Thu Jan 14:** PH day ends 14:59 WIB. Post thank-you/update; archive feedback. Optional Show HN at 9 PM WIB (09:00 ET) **only if** demo is instant and technical story ready.
- [ ] **Fri Jan 15:** Transparent results post on Indie Hackers/X/Peerlist — real numbers only (visitors, demo starts, signups, walls, embeds, what failed). If data is thin, say so.
- [ ] Sat–Sun: onboard new users, watch form spam/moderation, consent for feedback, rest.
- [ ] W3 content runs alongside: Proof Lab ep.1 + anatomy guide (calendar W3).

### Phase D — Harvest (Jan 18–22 and into W4)
- [ ] Outreach wave 2: 30 targeted prospects with one specific observation each (no mass email).
- [ ] Partner outreach: 10 agencies/web studios (value-first; no affiliate payout exists yet — say so).
- [ ] Publish one useful piece (W4: embed guide + Proof Lab); update listings with consented proof only if it exists.
- [ ] Day 30 scorecard: kill/scale channels; decide next 30 days; log in `decisions.md`.

---

## 3. Asset checklist (paths)

| Asset | Path / source | Status |
| --- | --- | --- |
| Product film 27.5 s | `videos/raveproof-product.mp4` | Ready (existing) |
| Promo film 60 s | `videos/raveproof-promo.mp4` | Ready (existing) |
| Vertical loop 12 s | `videos/raveproof-engaging.mp4` | Ready (existing) |
| Screenshots | `docs/landing.png`, `form.png`, `dashboard-inbox.png`, `dashboard-analytics.png`, `wall-fern-and-field.png`, `wall-editorial.png`, `embed-demo.png`, `dashboard-upgrade.png`, mobile captures | Ready (existing) |
| Launch cover, gallery frames, announcement cards | `marketing/assets/social/` (rendered via `marketing/studio/`) | Render with studio |
| PH listing copy (tagline/description/Maker comment) | `marketing/content/launch/product-hunt.md` | Drafted — human must edit into own voice |
| Show HN, Peerlist, Indie Hackers, X, LinkedIn posts | `marketing/content/launch/` | Drafted |
| Reply bank (pricing, cookies, demo data, Agency, competitors, bugs) | `marketing/content/launch/reply-bank.md` | Drafted |
| Outreach DM/email templates + consent ask | `marketing/content/launch/outreach.md` | Drafted |
| Launch email announcement (to opted-in list only; if no list exists, skip — do not cold-send) | `marketing/data/emails.json` (`launch-01`) | Drafted; sending tool not wired yet |
| UTM links | generated by `marketing/tools/utm.mjs`; logged in `marketing/data/launch.json` | Ready |

**Gallery order proposal (verify dimensions on PH help pages):**
1. Hero card / landing screenshot — "Testimonials that sell, minus the bloat."
2. Demo wall in Daylight (caption: "Demo workspace — fictional sample data").
3. Demo wall in Editorial / Midnight (same demo brand).
4. Moderation inbox (pending → approve → feature).
5. Embed demo + snippet (Shadow DOM, one script tag).
6. Cookieless analytics (aggregate counts).
7. Pricing/beta state (Free $0; Pro $19 listed, unlocked free during beta; Agency waitlist).
8. Product film 27.5 s embedded (placement per PH rules at upload time).

---

## 4. Launch-day runbook (WIB / PT)

| Time (WIB) | Time (PT) | Action | Owner |
| --- | --- | --- | --- |
| Wed 14:30 | Wed 23:30 (Tue) | Final link check (desktop+mobile), open reply bank, PH page, Maker comment | founder |
| Wed 15:01 | Wed 00:01 | PH go-live (scheduled); post Maker comment | auto / founder |
| Wed 15:00–23:00 | Wed 00:00–08:00 | Reply to every genuine comment within 15 min; log themes | founder + `community-manager` drafts |
| Wed 21:00 | Wed 06:00 | One X + LinkedIn post with PH link; ask for feedback only | `social-writer` drafts / founder posts |
| Wed 23:00–Thu 15:00 | Wed 08:00–24:00 | Cover US morning/afternoon; keep replies useful; fix urgent bugs only | founder |
| Thu 14:59 | Wed 23:59 | PH day ends; post thanks/update; archive | founder |
| Thu 21:00 | Thu 06:00 | Optional Show HN (only if ready) | founder |
| Fri | — | Honest results post; follow up with everyone who asked for help | founder + `social-writer` |

**Incident playbook:**
- **Broken link / app down:** reply quickly with status + canonical working link; fix first; never blame the platform.
- **Negative feedback:** thank → clarify without defensiveness → if bug, log and say what happens next; never delete legitimate criticism; never argue.
- **Pricing confusion:** paste the exact beta phrasing; point to pricing page; no dates.
- **"Is this just Senja/Famewall?"** use battlecard one-liner; be fair; link demo.
- **Demo data mistaken for customers:** correct clearly: "Fern & Field is a fictional demo brand, labelled as such." Check captions for the label.
- **Low traction:** normal for a first launch. Do not relaunch or ask for votes. Move to community-first W4 plan; write the honest retrospective.

---

## 5. Post-launch follow-up (week 4)
- Personal follow-up to every commenter who asked a question or reported a bug — close the loop.
- Convert feedback into a public "what we heard / what changed" note (only real themes, no invented numbers).
- Publish the results retrospective with real counts; note what we'll kill/scale.
- Update `launch.json` statuses and `decisions.md`.
- No paid promotion, no review buying, no second "launch" push to the same communities within 30 days.

---

## 6. Day-30 exit gate
- Every comment answered; zero upvote requests; zero policy removals.
- ≥3 real feedback conversations; ≥2 consented quotes if users allow (never fabricate if none).
- At least 1 channel with activation signal (demo starts/activated workspaces via UTM or manual count) — or an honest "no signal yet" with next bets.
- Launch assets + results archived in `data/launch.json` and `decisions.md`.
