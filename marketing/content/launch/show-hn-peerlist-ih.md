---
title: Launch Posts — Show HN, Peerlist, Indie Hackers & Communities
date: 2027-01
type: launch-kit
status: draft
owner: launch-manager
gate: "Human founder must edit to own voice and confirm readiness on the day. Read each community's rules before posting."
---

# Launch Posts: Show HN, Peerlist, Indie Hackers & Communities

**Rules first:** Show HN requires something people can try immediately, written by the founder, no marketing language, no upvote asks. Indie Hackers wants stories and lessons, not drive-bys. Reddit requires genuine history in a subreddit + reading its live rules; when in doubt, don't link. Peerlist Launchpad runs weekly from Monday; no upvote asks.

---

## 1. Show HN (optional — Thu 14 Jan 2027, 9 PM WIB / 9 AM ET)

**Title (57 chars):** Show HN: Raveproof – collect and embed customer testimonials

**URL:** https://raveproof.app-test2.workers.dev/?utm_source=hackernews&utm_medium=community&utm_campaign=w02-launch-proof-without-bloat&utm_content=hn-show

**First comment (must be founder's own words; keep it technical and modest):**

> I'm Azwa, a solo builder in Indonesia. Raveproof is a small testimonial tool I built on Cloudflare Workers + D1: one shareable form, a moderation inbox, hosted wall pages, and an embeddable widget.
>
> A few implementation choices people here might find interesting:
>
> • The embed renders inside a Shadow DOM so host-page CSS doesn't leak into the widget and vice versa. The snippet is one div + one async script.
> • Public walls and embeds use cookieless aggregate counters only — per workspace, per UTC day: wall_view, widget_load, cta_click, form_view, form_submit. No cookies, no per-visitor identifiers, no third-party ad trackers on those surfaces. CTA clicks are sent with a keepalive POST.
> • Submissions are pending by default and only approved entries appear on public routes. Public API responses don't include moderation fields.
> • Hosted wall pages are served by the Worker, which rewrites title/meta/OG tags from the wall record (run_worker_first on /w/* and /api/*).
> • Auth is PBKDF2-SHA256 at 100,000 iterations (the Workers production max) with per-user salt; session cookie HttpOnly/SameSite=Lax/Secure on HTTPS; same-origin guard on cookie-authenticated mutations.
> • One Worker + one D1 database; no KV/R2/DO/Queues. Runs on the free tier at this traffic level.
>
> Billing is not wired. During public beta every workspace gets Pro features unlocked free, and the Agency plan is a waitlist. Demo data (Fern & Field / Halcyon Studio) is fictional and labelled in the UI.
>
> Things I'd value technical feedback on: anything fragile in the Shadow DOM embed (style inheritance edge cases, CSP, script loaders), whether the aggregate analytics model is missing something obvious without creeping into tracking, and Cloudflare Workers/D1 gotchas I should worry about as usage grows. I'll stick around to answer questions.
>
> Demo wall: https://raveproof.app-test2.workers.dev/w/fern-and-field (fictional sample content)
> Embed demo: https://raveproof.app-test2.workers.dev/embed-demo
> Source: https://github.com/AZWALUWU/raveproof

**Skip if:** the demo isn't reachable without signup, or the day's news would bury it, or the founder isn't available to answer comments for several hours. Do not delete and repost.

---

## 2. Peerlist Launchpad (Mon 11 Jan 2027 — week window)

**Tagline:** Testimonials that sell, minus the bloat.

**Description:**
> Raveproof gives small teams one shareable form to collect testimonials, an approval inbox so nothing goes live without you, and a wall of love you can host or embed with one script tag. Four themes. Shadow DOM embed so styles don't clash. Public walls and embeds use cookieless aggregate counts only. Built solo on Cloudflare Workers + D1. Public beta — Pro features unlocked free while billing is unfinished. Demo brands are fictional and labelled.

**Launch comment:**
> I built Raveproof because I wanted a testimonial tool that stops at the job: collect → approve → wall → embed. No AI writer, no review-suite dashboard.
>
> A few details I'm proud of: every submission lands as pending; the embed renders in Shadow DOM; public walls/embeds use cookieless aggregate counters; the whole thing runs on Cloudflare's free tier.
>
> The demo workspace is one click on the landing page and expires after 48 hours. Fern & Field is a fictional demo brand — sample content, labelled as such.
>
> Would love feedback on the flow and on what's missing before I open the Agency plan. No upvotes needed — honest notes are more useful.

**Check before posting:** launch window opens Monday weekly; profile verified; individual account; no DMs asking for votes.

---

## 3. Indie Hackers post (Day ~23 of 30-day plan, Jan 15, after launch)

**Title:** I launched a testimonial tool on Cloudflare's free tier. Here's what the first two weeks taught me (real numbers).

**Body:**
> I'm Azwa. I built Raveproof — a small testimonial tool (one form → approval inbox → hosted wall or one-line embed) — and launched it on Product Hunt on 13 January.
>
> **Why I built it**
> [2–3 sentences in your own words about the frustration with bloated review suites and why "calm software" felt missing.]
>
> **The build**
> React 19 + Hono + Cloudflare Workers + D1. One Worker, one D1 database, no other paid services. Tests: 21 unit, 155 integration checks against wrangler dev + a throwaway D1, and a 63-check production smoke suite. Three promo/product films built from code and real captures.
>
> During public beta every workspace gets Pro-level features unlocked free while billing isn't wired. Demo brands are fictional and labelled.
>
> **What happened after launch** (fill with REAL numbers only — if traffic was tiny, say so and say why you think so)
> - Product Hunt: [rank/points/comments — whatever is true]
> - Site visits / demo starts / new workspaces / walls / testimonials approved: [real counts or "not measured yet"]
> - Live embeds confirmed: [real count or 0]
> - Best feedback comment: [exact quote, with permission or public link]
> - What broke or confused people: [real list]
>
> **What I'd do differently**
> [real lessons]
>
> **What's next**
> [real decision — e.g., keep building in public, focus on agency outreach, fix X]
>
> **Ask:** if you've collected testimonials before, what stopped you from putting them on your site? And for agency folks: what would a client handoff need?
>
> Links in a comment if that's better for the thread: [demo] [repo]

**Do not post** until you can fill the numbers section with real data. Never invent launch numbers or rank.

---

## 4. Reddit (only when rules + account history allow)

**Before posting:**
1. Read the subreddit rules on the live site (sidebar / wiki / stickied mod post).
2. Check whether it allows self-promotion, requires a weekly promo thread, minimum karma/age, or mod approval.
3. Spend at least a week leaving genuinely useful comments in that subreddit before mentioning Raveproof.
4. Disclose you're the founder. No throwaway accounts, no disguised "my friend made this", no fake stories, no link if links are restricted — offer to share on request or put it in a comment only if allowed.

**Discussion starter (value-first, link only if allowed — example for a small-business/marketing community):**

**Title:** I read my own testimonial page as a skeptical customer — here are the 5 things I'd fix on most sites

**Body:**
> After building a testimonial tool I started noticing the same problems on small-business sites everywhere. Sharing in case it helps:
>
> 1. "Great service!" quotes that could belong to anyone. Ask for a before, a change and one specific detail.
> 2. Twenty anonymous one-liners instead of three names with context. Say who they are (with permission).
> 3. Reviews from two years ago and nothing recent — re-ask after big milestones.
> 4. No next step. A wall of love without a CTA is a dead end.
> 5. Only one place to read them (a hard-to-find page) while the homepage has none.
>
> I wrote a free checklist for this and built a small tool that generates better questions. Happy to share a link if it's useful — don't want to spam. (Founder of a testimonial tool, so take my bias into account.)
>
> What's the worst "proof" section you've seen on a site you actually liked?

**Never** use this if the subreddit forbids self-promotion or if you don't have real history there. One removed post can get the domain banned.

---

## 5. Directory submissions (free only)

| Directory | Action | Requirements (verified 23 Dec 2026 — re-check) | Status |
| --- | --- | --- | --- |
| Uneed | Join free queue Day 1 | Queue ≥50 days out; 10 upvotes to stay published, 20 for do-follow backlink; paid fast-track skipped at $0 | todo |
| Startup Stash | Free listing application | Editor-reviewed; can take weeks; selective; paid $299–$599 skipped | todo |
| Fazier Basic Free | Submit in W1 only if a footer/homepage backlink is acceptable | Reviewed within 30 days; free plan requires a backlink to Fazier | decide |
| TinyLaunch Standard Free | Submit early Jan | Free launches can stay in homepage queue; badge/backlink only if comfortable | decide |
| BetaList | Skip | Paid only | skipped |
| DevHunt | Skip | Developer tools only | skipped |
| MicroLaunch | Park | Free path unverified; paid plans shown | parked |
| SaaSHub / AlternativeTo / G2 / Capterra | Post-launch only, once real reviews exist | Never seed reviews | parked |

For each submission use the short description above, consistent demo labelling, and the UTM `utm_source=<directory>&utm_medium=launch&utm_campaign=w02-launch-proof-without-bloat&utm_content=listing`.
