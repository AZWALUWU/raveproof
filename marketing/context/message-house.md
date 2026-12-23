---
title: Raveproof Message House
date: 2026-12-23
tags: [raveproof, marketing, messaging, positioning]
status: active
---

# Message House

One core message, five pillars, one proof for every claim. Owned by `brand-strategist`; edited by `brand-editor`; cleared by `proof-steward`.

## 1. The roof — core message

> **Raveproof turns happy customers' words into a wall of love that sells — collect with one link, approve every word, embed anywhere.**

**Short forms**

| Use | Copy |
| --- | --- |
| Tagline (site, decks) | Testimonials that sell, minus the bloat. |
| One-liner (≤100 chars) | Collect testimonials with one link, curate them, and embed a wall of love anywhere. |
| Elevator (20 words) | Raveproof collects testimonials with one link, helps you curate them, and publishes a wall of love anywhere. |
| Category line | A focused testimonial tool: collection form, approval inbox, wall of love. |

**The enemy** (what we position against, never a competitor by name): the mess and the bloat — praise buried in chats and screenshots, bloated review suites with features nobody asked for, review tools that put publishing before approval or trackers before trust.

**The wedge in one sentence:** small, calm, approval-first, embeddable anywhere, cookieless by default — and honest about being in beta.

## 2. The pillars — what we say, and why it's believable

### Pillar 1 — Collect in a minute
- **Claim:** One link collects a real testimonial. Customers don't create an account.
- **Proof:** Public form `/c/<slug>` with 1–5 stars, written note, name/role/company and an optional YouTube or Vimeo link (Pro; unlocked in beta). Honeypot + per-IP rate limiting. Configurable thank-you message.
- **Proof asset:** Live demo form `raveproof.app-test2.workers.dev/c/fern-and-field-story` (fictional demo brand).
- **Audience translation:** "Send one link after the good thing happens."

### Pillar 2 — You approve every word
- **Claim:** Nothing goes live without you. Submissions arrive as pending, and you decide what the world sees.
- **Proof:** Pending-by-default inbox; approve, hide, feature (pins to top), edit for typos or private details, delete; up to 6 tags per testimonial.
- **Proof asset:** Halcyon Studio demo workspace ("Try live demo") — labelled demo.
- **Why it matters:** approval-first is the opposite of "reviews blast onto your site". It's how you protect your brand without writing reviews yourself.

### Pillar 3 — Looks like your brand, not ours
- **Claim:** A wall of love that looks designed, not defaulted.
- **Proof:** Hosted wall with your brand name, logo, accent colour, headline/subheadline and CTA; four hand-tuned themes: Daylight (Free), Midnight and Editorial (Pro), Sunset (Agency). Pro can hide Raveproof branding (unlocked in beta).
- **Proof asset:** Same demo proof in `/w/fern-and-field` (light) and `/w/fern-and-field-stories` (editorial); theme gallery from public walls.
- **Guardrail:** Sunset is Agency-only today; don't advertise it as available on Free/Pro.

### Pillar 4 — Lives anywhere, plays nicely
- **Claim:** Host it on Raveproof or embed it on any site with one script tag; your site's styles stay where they are.
- **Proof:** `<div data-raveproof="your-wall"></div>` + one async script; widget renders inside a Shadow DOM so CSS doesn't leak in or out. Export CSV + JSON (Pro; unlocked in beta).
- **Proof asset:** `/embed-demo` page.
- **Guardrail:** It is an embed, not a native integration with any builder; it works on any site where you can paste HTML.

### Pillar 5 — Quietly measurable, without cookies
- **Claim:** See which walls and CTAs get clicks without setting cookies or loading third-party ad trackers on public walls and embeds.
- **Proof:** Aggregate per-UTC-day counters for wall views, widget loads, CTA clicks, form views, form submits, plus form conversion. 14-day chart in the dashboard.
- **Proof asset:** Demo dashboard analytics tab (labelled demo).
- **Guardrail:** Describe exactly what it does; never say "GDPR compliant".

### Supporting pillar — Honest beta
- **Claim:** Free $0 plan. During public beta, Pro features are unlocked free while billing is finished. No card. Agency is waitlist-only.
- **Proof:** Pricing page cards, waitlist capture in Upgrade tab, `BETA_MODE` behavior.
- **Why we say it:** Transparency is a differentiator in a category that hides pricing. It also removes the fake urgency temptation.

## 3. Persona-specific angles

| ICP | Their moment | Lead message | Proof to show first | Primary CTA |
| --- | --- | --- | --- | --- |
| **Coaches & course creators** | Launching a cohort; sales page needs proof | "Proof next to your offer, not buried in a Highlights folder" | Editorial wall + form | Try demo / open demo wall |
| **Agencies & freelancers** | Building a client site; client's reviews live in Google/WhatsApp | "A branded wall you can hand a client in an afternoon" | Themes + embed demo + export | Try demo; Agency waitlist |
| **Indie SaaS & product founders** | Landing page needs social proof before launch; allergic to review suites | "One script tag, no review-platform bloat, no cookies" | Embed demo + cookieless analytics | Try demo / live demo |
| **Local service businesses** | Great word-of-mouth in chats; website looks less trusted than they are | "Turn happy customers into proof on your site — no tech skills needed" | Daylight wall + form | Open demo wall / start free |

## 4. Objection-handling matrix

| Objection | Reframe (honest) | What to say | Don't say |
| --- | --- | --- | --- |
| "I can just screenshot WhatsApp messages." | Screenshots are static, unscalable, awkward | "Screenshots lose their context and need a designer for every new one. A wall updates when you approve a new note." | "Screenshots are fake" |
| "Why not Google Reviews / Trustpilot?" | Different job | "Those are third-party review platforms and you play by their rules. Raveproof is proof you own and style, with your approval on every word." | "We replace Trustpilot." |
| "Why not Senja / Testimonial.to / (other)?" | Some need more; some need calm | "If you need integrations, imports and video recording, those are built for that. Raveproof is for a calm link → approve → wall flow; compare features in our dated, linked comparison." | Any unverified price/feature claim or trash talk |
| "Is it free?" | Be direct | "There's a Free $0 plan (1 wall, 1 form, 25 testimonials). During public beta every workspace gets Pro features and limits unlocked free while we finish billing; no card. Agency is waitlist-only." | "Free forever" / "price locked" / "billing launches soon" |
| "What happens when the beta ends?" | Be honest | "The pricing page lists what Free, Pro ($19/mo) and Agency ($49/mo) will include when billing opens. We don't have a date, and we won't pretend to." | A date, countdown, or "grandfathered for life" |
| "Will it slow down my site?" | Concrete engineering | "One async script tag and a small widget whose styles are isolated in a Shadow DOM. (Don't quote a kB number.)" | "Zero impact" |
| "Do I need a developer?" | Two paths | "The hosted wall is zero code. The embed is copy-pasting one container div and one script tag." | "Works everywhere automatically" |
| "Can customers record or upload video?" | Boundary | "They can attach a YouTube or Vimeo link (Pro; unlocked in beta). Direct upload or in-browser recording isn't built yet." | "Upload videos easily" |
| "Is it private / GDPR?" | Describe behavior | "Public walls and embeds use aggregate counters only, no cookies, no third-party ad trackers. Your own site's policies and banners still apply, and you edit or hide any testimonial." | "GDPR compliant" / "No cookie banner needed" |
| "How do I know it's reliable?" | Show work | "Public demo walls, live embed demo, one-click demo workspace, and an open repo. It's a public beta, so we tell you what's not done yet." | Invented uptime or customer counts |
| "Why should I trust the testimonials shown?" | Demo labelling | "The Fern & Field and Halcyon Studio walls are fictional demo brands, labelled as such. Raveproof exists for real customer feedback only; you approve every word before it goes live." | Presenting demo quotes as customers |

## 5. Proof points library (green only)

| Point | Use where | Required label |
| --- | --- | --- |
| One link, no customer account | Hero, comparison, social | — |
| Pending by default; approve / hide / feature / edit / delete | Trust, how-it-works | — |
| Four themes: Daylight, Midnight, Editorial, Sunset (plan-gated) | Design, carousels | Note plan limits when specific themes shown: Sunset is Agency |
| One script tag + Shadow DOM isolation | Embed, developers | — |
| Cookieless aggregate counters: wall views, widget loads, CTA clicks, form views, submits, conversion | Privacy, analytics | "Public walls and embeds" |
| 1–5 stars, note, name/role/company, optional YouTube/Vimeo link (Pro; unlocked in beta) | Form features | Note video is a link, not upload |
| Free during public beta; Pro unlocked free; no card; Agency waitlist | Pricing, CTAs | No date, no "forever" |
| Export CSV + JSON (Pro; unlocked in beta) | Data ownership, agencies | — |
| Built on Cloudflare Workers + D1, runs on the free tier | Build-in-public, technical audience | — |
| 21 unit + 155 integration + 63 prod smoke checks | Engineering credibility only | Don't lead with it; date it |
| 3 self-produced films (60 s, 27.5 s, 12 s) | Launch, social | — |

## 6. Message tests (how we'll know it's working)

| Test | Where | Hypotheses | Primary metric |
| --- | --- | --- | --- |
| Hero angle A "collect" vs B "wall that sells" vs C "approve every word" | Landing page | Outcome-led B wins clicks on demo, C wins demo-to-signup | Hero CTA clicks → demo starts; 2-week time-box |
| "Free during public beta" vs "Pro unlocked free while we finish billing" | Pricing/hero subline | Plain "Pro features unlocked free" has clearer value | Plan click / waitlist / signup |
| Demo-first CTA ("Open a demo wall") vs "Start free" | Social + landing | Demo-first lowers friction for cold traffic | Demo opens per 1,000 visits |
| Pillar mix: proof craft vs product build notes | Social/content | Proof-craft content gets saved/shared more | Saves + profile clicks + UTM demo visits |

Record results in `marketing/strategy/growth-experiments.md`; label small n; don't call a 2-vs-3 split a winner.

## 7. Naming & phrase bank (test, don't spray)

- Primary tagline: **Testimonials that sell, minus the bloat.**
- Hero candidates: "Your best proof is stuck in someone's chat." / "One link in. A wall of proof out." / "Collect the praise. Keep the control." / "Kind words, put to work." / "Proof, not paperwork."
- CTA verbs: Start free · Open demo wall · Try the live demo · See the embed · Copy the embed snippet · Join the Agency waitlist.
- Avoid CTA: "Get started free!!", "Unlock your potential", "Boost conversions 10×".
- Series names: **The Proof Lab** · **One Link Away** · **Calm Software** · **Proof in Public** · **Ask Better** · **Beta Notes**.

---

*If a line here conflicts with `fact-sheet.md`, the fact sheet wins. Flag conflicts to `brand-strategist` and `proof-steward`.*
