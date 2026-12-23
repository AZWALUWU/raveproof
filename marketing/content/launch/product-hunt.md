---
title: Product Hunt Launch Kit — Raveproof
date: 2027-01-13
type: launch-kit
platform: Product Hunt
status: draft
owner: launch-manager
gate: "Human founder must personalise the Maker comment into their own voice; proof-steward PASS recorded 2026-12-23; re-check PH rules and image sizes before upload."
---

# Product Hunt Launch Kit

**Launch:** Wednesday 13 January 2027, 12:01 AM Pacific (3:01 PM WIB) · **Page:** [Product Hunt product URL — add after scheduling] · **Live site:** https://raveproof.app-test2.workers.dev · **UTM:** `?utm_source=producthunt&utm_medium=launch&utm_campaign=w02-launch-proof-without-bloat&utm_content=ph-lead`

**Rules reminder:** personal account only; ask for feedback, never upvotes; no vote gated anything; no mass DMs; answer every comment. Re-read Product Hunt's featuring and community guidelines on launch day.

---

## Listing copy

**Name:** Raveproof

**Tagline (39/60 chars):** Testimonials that sell, minus the bloat.

**Alternative tagline (56/60 chars):** Collect, curate, and embed testimonials without cookies.

**Short description (≤260 chars, pick for the "about" field):**
> One shareable form collects customer testimonials. A calm inbox lets you approve every word. A themed wall of love goes live on its own page or embeds on any site with one script tag. Free during public beta.

**Long description (≤500 chars):**
> Raveproof collects, curates, and embeds customer testimonials without the bloat of a review suite. Share one form (no account needed for customers), approve or feature every note before it goes live, and publish a wall of love in four hand-tuned themes — on its own page or embedded on any site with one script tag. Public walls and embeds use cookieless aggregate counters only. Free during public beta; Pro features are unlocked free while billing is unfinished. Built solo on Cloudflare Workers + D1. Demo workspace uses clearly labelled fictional sample content.

**Topics (suggested, confirm current list):** SaaS · Marketing · Social Proof? / Web App · Developer Tools (pick 3–5 that exist on PH today and fit best — testimonials/website builder/marketing).

**Links:**
- Website: https://raveproof.app-test2.workers.dev/?utm_source=producthunt&utm_medium=launch&utm_campaign=w02-launch-proof-without-bloat&utm_content=ph-website
- Live demo wall (Daylight): https://raveproof.app-test2.workers.dev/w/fern-and-field
- Embed demo: https://raveproof.app-test2.workers.dev/embed-demo
- Free tool: https://raveproof.app-test2.workers.dev/tools/testimonial-questions/?utm_source=producthunt&utm_medium=launch&utm_campaign=w02-launch-proof-without-bloat&utm_content=ph-tool
- Repo: https://github.com/AZWALUWU/raveproof

---

## Gallery plan (verify current image specs on PH help pages before upload)

Required at time of research: at least one 1270×760 image; 240×240 logo; square thumbnail. Do not claim a spec that isn't in the uploader.

| # | Image | Caption (shown under gallery) | Notes |
| --- | --- | --- | --- |
| 1 | Launch cover (studio card, 1270×760) | Testimonials that sell, minus the bloat. | From `marketing/assets/social/` |
| 2 | Landing / product hero screenshot | One link in. A wall of proof out. | Real app capture; crop to spec |
| 3 | Demo wall — Daylight | Wall of love in the Daylight theme. Fictional demo brand (Fern & Field) — sample content. | Real capture; demo label in caption |
| 4 | Demo wall — Editorial | Same demo proof in the Editorial theme. Sample content, fictional brand. | Real capture |
| 5 | Dashboard inbox | Every submission arrives pending. You approve, feature, hide or edit every word. | Real capture; Halcyon Studio is a fictional demo workspace |
| 6 | Embed demo | One script tag. Shadow DOM keeps your site's styles intact. | Real capture of `/embed-demo` |
| 7 | Analytics | Cookieless aggregate counts: wall views, widget loads, CTA clicks, form views, submits, conversion. | Demo workspace analytics, labelled sample |
| 8 | Studio screenshot of plans/beta | Free $0. Pro unlocked free during public beta — no card. Billing isn't wired yet; Agency is waitlist-only. | Render via studio card (`launch-pricing`) |

**Video:** embed `videos/raveproof-product.mp4` (27.5 s, real captures, 1920×1080) in the gallery/video field if the current uploader allows it. Fallback: upload the 27.5 s film as the video and keep 5–6 images.

**Logo/thumbnail:** gradient speech-bubble mark from `public/favicon.svg` at 240×240 and 1270×760 cover. Render through the studio or export from the SVG.

---

## First Maker comment (≤5,000 chars — PERSONALISE: use Azwa's own voice, no AI-sounding polish, no claims beyond fact sheet)

> Hey Product Hunt — I'm Azwa, a solo builder in Indonesia. I built Raveproof because collecting a few honest testimonials shouldn't require a 40-tab review suite or a cookie banner on your site.
>
> Raveproof does a small number of things on purpose:
>
> • One shareable form. Customers rate 1–5 stars, write a note, add their name/role/company, and can attach a YouTube or Vimeo link on Pro. No customer account.
> • A calm approval inbox. Every submission arrives as pending. You approve, feature, hide, edit or delete before anything goes live.
> • A wall of love that looks like you. Brand name, logo, accent colour, headline, CTA and four hand-tuned themes.
> • A one-line embed. One div, one script tag. The widget renders inside a Shadow DOM so your site's CSS and the widget's CSS don't leak into each other.
> • Quiet numbers. Public walls and embeds use cookieless aggregate counters only — wall views, widget loads, CTA clicks, form views, form submits, conversion. No cookies or third-party ad trackers on those surfaces.
>
> It's built on React 19 + Hono + Cloudflare Workers + D1 and runs on Cloudflare's free tier at this scale.
>
> Honest status: this is a public beta. Pro features and limits are unlocked free while billing isn't wired — no card, no countdown, no fake "free forever". When billing opens, Free stays $0 (1 wall, 1 form, 25 testimonials) and Pro is listed at $19/month (5 walls, 5 forms, 250 testimonials, video links, hide branding, export). Agency is listed at $49/month with 25 walls/forms and 2,000 testimonials — that one is a waitlist for now. Payments aren't wired yet, so nothing can be charged.
>
> The showcase studio, Fern & Field, is a **fictional demo brand** — the testimonials are sample content written for the demo, and they're labelled that way in the app. Same for the one-click Halcyon Studio demo workspace. Raveproof is for real customer words only, which is why every submission waits for your approval.
>
> What I'd love feedback on:
> 1. Is the form → inbox → wall → embed flow clear within two minutes?
> 2. Does the embed look like it belongs on your site, or does something feel off?
> 3. What would stop you from using this for real customers?
> 4. For agencies/devs: does Shadow DOM isolation + cookieless counts actually matter to you, or is it a nice-to-have?
>
> No need to upvote — a bug report or a blunt "I don't get X" is more useful. I'll be around all day answering questions.
>
> Try it:
> • Demo workspace (one click, no signup, expires after 48 h): https://raveproof.app-test2.workers.dev/?utm_source=producthunt&utm_medium=launch&utm_campaign=w02-launch-proof-without-bloat&utm_content=ph-maker-demo
> • Live demo wall: https://raveproof.app-test2.workers.dev/w/fern-and-field
> • Embed demo: https://raveproof.app-test2.workers.dev/embed-demo
> • Free Testimonial Questions Generator: https://raveproof.app-test2.workers.dev/tools/testimonial-questions/
> • Source: https://github.com/AZWALUWU/raveproof

**Check before posting:** If billing is still not wired on launch day (expected), keep all beta wording exactly. If any fact changed, update from `marketing/context/fact-sheet.md` first.

---

## Launch-day posts (native to each platform)

### X (post at ~21:00 WIB / 6 AM PT; reply link thread style)
> Raveproof is live on Product Hunt today.
>
> A small testimonial tool: one form → an approval inbox → four wall themes → one script tag. No review-suite bloat. No cookies on public walls or embeds — just aggregate counts.
>
> Free during public beta; billing isn't wired yet.
>
> Demo + feedback: [PH link]

### X thread (5 posts, optional follow-up)
1. "Most testimonial tools are turning into review suites. I built the opposite. Raveproof is live on Product Hunt today: one form, one approval inbox, four wall themes, one script tag."
2. "Customers don't need an account. They rate 1–5 stars, write a note, add name/role/company — and can paste a YouTube/Vimeo link (Pro; unlocked free during beta)."
3. "Every submission lands as pending. You approve, feature, hide, edit or delete. Nothing goes public without you. That's on purpose."
4. "The embed renders in a Shadow DOM so it doesn't fight your CSS. Public walls and embeds use cookieless aggregate counters — no cookies, no ad trackers."
5. "Honest status: public beta. Pro features unlocked free while I finish billing; Agency is waitlist-only. Demo data is fictional and labelled. Feedback beats upvotes — tell me what's unclear: [PH link]"

### LinkedIn
> Raveproof is live on Product Hunt today: "Testimonials that sell, minus the bloat."
>
> The category has been drifting toward heavier review suites, AI writers and 14-tab dashboards. I went the other way:
>
> → One shareable form. No customer account.
> → One approval inbox. Submissions are pending until you approve them.
> → Four hand-tuned wall themes (Daylight, Midnight, Editorial, Sunset — with Sunset on the Agency plan).
> → One script tag. Shadow DOM keeps the widget's styles separate from your site's.
> → Cookieless aggregate counts on public walls and embeds.
>
> Honest status: public beta. Pro features are unlocked free while billing is finished (no card, no countdown), billing isn't wired yet, and the Agency plan is a waitlist. The demo brand Fern & Field is fictional and labelled as sample content.
>
> If you have two minutes: try the embed demo and tell me what's unclear. Feedback beats upvotes.
> [link]

*Do not put the link in the body if you're testing comment-link placement (EXP-008); use the first comment.*

### Peerlist / Threads variant
> Launched Raveproof on Product Hunt today: a testimonial tool with one form, an approval inbox, four wall themes and a one-line Shadow DOM embed. Cookieless counts on public walls and embeds. Built on Cloudflare Workers + D1. Free Pro during public beta. Demo data is fictional and labelled. Would love feedback on what's confusing: [link]

---

## Pre-launch warm-up posts (for the week before)

**X / LinkedIn (Jan 6–8):**
> Most testimonial tools are turning into review suites. I built the opposite: one form, one approval inbox, four wall themes, one line of embed code. No cookies on public walls or embeds — only aggregate counts.
>
> Stack: React 19 + Hono + Cloudflare Workers + D1. Infrastructure bill so far: $0.
>
> Public beta: Pro features are free while billing is unfinished. Launching on Product Hunt on 13 January — I'll share the numbers whether they're good or bad. Here's the 12-second loop: [video]. What's confusing about it?

**LinkedIn version:** same, expanded with one short lesson learned building on Workers (no fake metrics).
> Ask: "What would you expect a testimonial tool like this to do that I'm missing?"
