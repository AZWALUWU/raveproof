---
title: "The Agency Proof Kit: A Repeatable Testimonial Wall for Every Client Site"
slug: "agency-proof-kit"
description: "How web designers and small agencies turn 'can you put these reviews on our site?' into a repeatable, billable deliverable — with themes, embeds, export and a clean client handoff."
meta_title: "The Agency Proof Kit: Testimonial Walls for Client Sites"
meta_description: "A repeatable process for agencies and freelancers: collect client testimonials, approve them, style a wall, embed with one line and hand it off cleanly."
date: 2027-02-08
author: "Azwa Luwu"
pillar: "Agency & Local Proof"
primary_keyword: "testimonial wall for client sites"
tags: [agencies, freelancers, testimonials, client-work, web-design]
status: draft
internal_links:
  - "/blog/embed-testimonial-wall"
  - "/blog/testimonial-wall-design"
  - "/w/fern-and-field"
  - "/w/fern-and-field-stories"
sources:
  - "Raveproof fact sheet — marketing/context/fact-sheet.md"
  - "marketing/strategy/battlecards.md (competitor landscape, accessed 23 Dec 2026)"
---

# The Agency Proof Kit: A Repeatable Testimonial Wall for Every Client Site

**Charge for the outcome, deliver a repeatable system: one form per client, one approval inbox, one themed wall, one embed line, export at hand-off.** The process takes an afternoon the first time and under an hour per client once it's yours.

Every web designer knows the message: "Can you put these reviews from Google and WhatsApp on our new site?" It sounds small. Then you're screenshotting five-star comments, pasting them into a carousel, rebuilding the section when the client sends another one, and wondering what to bill it as.

Testimonials are one of the few website sections that keep changing after launch. That makes them a service, not a one-off task — if you have a system.

Here's the system.

## Why this is a real deliverable (not busywork)

- **It's the section the client's customers actually read.** Even if the client doesn't track it, they'll ask for a "reviews section" on every site. You're already being asked to do this.
- **It recurs.** New testimonials arrive monthly. A wall that updates without a redesign is less work for you and more valuable to the client.
- **It's natural to package.** "Website launch" → "Launch + proof setup". Or a small monthly add-on for collecting and curating new testimonials. You define the scope with your client; the tool just makes it repeatable.
- **It's low-risk.** No custom database, no review moderation team, no platform migration. One form, one wall, one snippet, one export.

## The 5-step agency workflow

### 1. Scope it in one sentence
> "We'll set up a testimonial page for [client]: a form you can send customers, an inbox where you approve every note, a branded wall on your site, and a one-page guide so you can manage it yourself."

Write this in the proposal. It's clear, it sounds professional, and it tells the client exactly what they own at the end.

### 2. Collect the raw material
- Create the client's workspace and collection form. Use the client's branding (name, logo, accent colour).
- Write the **form prompt** in a way real customers can answer: "What was going on before, and what changed after?" — not "Write a testimonial."
- If the client already has reviews (Google, Facebook, messages), ask the client to paste the best few into the workspace manually, with permission. (Raveproof supports manually added testimonials; only approved entries appear publicly.)
- Send the form link to the client with a short ask script they can forward — or send it on their behalf if they prefer.

### 3. Curate like an editor, not a collector
- Every form submission lands as **pending**. Review with the client (or on their behalf): approve the specific ones, hide the rest, feature the strongest to pin them to the top.
- Trim a typo or a private detail with the submitter's agreement; never add adjectives or claim results they didn't claim.
- Apply up to six tags to keep the inbox sorted (e.g., `coaching`, `webinar`, `studio`, `corporate`) — tags are lowercase, max 24 characters each.
- Ask the client to confirm permission wording once. It's the same ask for every review.

### 4. Style the wall in the client's brand
- Set the wall's **brand name, logo, accent colour, headline, subheadline** and a **CTA** (label + link) — e.g., "Book a call" → the client's booking page.
- Pick a theme:
  - **Daylight** — light, warm; works on most sites.
  - **Midnight** — dark, high-contrast; great for studios, agencies, night-mode sites.
  - **Editorial** — serif, magazine feel; strong for coaches, writers, craft brands.
  - **Sunset** — warm gradient accents; the Agency-level theme.
- **Beta reality:** during public beta every workspace can use Pro themes (Daylight, Midnight, Editorial) and features free, even on the Free plan. Sunset is an Agency-plan theme, and Agency is currently waitlist-only.
- Add a CTA that matches the client's real goal. A wall without a CTA is a dead end; a wall with "Book a class" is a sales asset.

### 5. Ship and hand off
- **Hosted wall** is instant: give the client `/w/<slug>` — zero code, works anywhere.
- **Embed** on their site: paste this into the page where the wall should appear (custom HTML block / embed element):

```html
<div data-raveproof="client-wall-slug"></div>
<script src="https://raveproof.app-test2.workers.dev/embed.js" async></script>
```

- The widget renders inside a **Shadow DOM**, so your carefully written global CSS doesn't fight it, and its CSS doesn't leak into the site. That's a real maintenance saver on multi-client sites.
- **Hand-off doc (template below):** wall URL, form URL, how to approve/feature/hide, how to change CTA or theme, export steps (CSV/JSON — a Pro feature, unlocked during public beta), who to contact for support.
- **Record the embed location** in the site's CMS notes. When the client redesigns, the wall won't get lost.

## One afternoon: your first agency setup (checklist)

- [ ] Create the client workspace; add brand name, logo, accent colour.
- [ ] Create one collection form for the main audience (or split by job type later).
- [ ] Add the questions you'll ask in the intro/prompt (3 questions max — see the [free generator](/tools/testimonial-questions/)).
- [ ] Manually add 3–5 existing reviews (with permission) so the wall isn't empty at launch.
- [ ] Choose a theme, headline, subheadline and CTA label + link.
- [ ] Approve, feature, hide as needed. Open the hosted wall on mobile.
- [ ] Paste the embed snippet on a staging page; check it in a private window and on a phone.
- [ ] Send the ask script to 10 of the client's happy customers (or hand it to the client to send).
- [ ] Export a CSV/JSON snapshot at hand-off (Pro; unlocked during beta).
- [ ] Deliver the one-page hand-off guide.

## Hand-off doc template (copy into your deliverable)

```
[CLIENT] — TESTIMONIAL WALL HAND-OFF

Your wall: https://raveproof.app-test2.workers.dev/w/<slug>
Your form: https://raveproof.app-test2.workers.dev/c/<slug>

How it works
1. Share the form link after a happy moment. Customers don't need an account.
2. Every submission arrives as PENDING. Nothing shows on your site until you approve it.
3. In the dashboard you can approve, feature (pin to top), hide, edit (typos/private details) or delete.
4. Approved entries appear on your hosted wall and on your website embed.

Your website embed
[paste the two-line snippet and where it lives]

Everyday tasks
- New review arrived: Dashboard → Inbox → open the pending note → Approve or Hide.
- Want it at the top: toggle Feature.
- New CTA (e.g. "Book a class"): Dashboard → Walls → edit CTA label + link.
- Change theme/accent: Dashboard → Walls → edit.
- Get your data: Dashboard → Settings → Export (CSV/JSON).

Handy links
- Wall: /w/<slug>
- Form: /c/<slug>
- Questions to ask customers: /tools/testimonial-questions/

Support: [your name, email]
```

## What to charge for it (agency pricing is your call)

There's no official Raveproof agency price during beta — and billing isn't wired yet, so nothing can be charged for Raveproof itself. You set your own service fee for setup and management.

Three simple packages agencies commonly use for work like this:
1. **Setup add-on** — one fixed fee to launch the wall with the site.
2. **Monthly curation** — a small retainer to review new testimonials with the client, update the wall and send fresh asks each month.
3. **Full proof package** — setup + request templates + training, delivered with the site.

Don't position it as "software resale". You're selling a clean, on-brand proof section — and a process the client can run themselves afterwards.

## Export and ownership

The client should own their words and be able to leave with them. During public beta, CSV and JSON export are available on every workspace (Pro features are unlocked free while billing is finished). Export at hand-off; tell the client they can export anytime. It builds trust, and it's the opposite of lock-in.

## The honest part: what Raveproof doesn't do today

You'll see testimonial suites promising "unlimited client workspaces and white-label" on a live agency plan. Here's where Raveproof stands right now:

- **The Agency plan is a waitlist, not a purchase.** Agency ($49/mo when billing opens — no date promised) is listed with 25 walls, 25 forms, 2,000 testimonials, all four themes (including Sunset) and Pro features. Today you can **join the waitlist** from the Upgrade tab; nothing is charged.
- **During beta you can use Pro-level limits free** (5 walls, 250 testimonials, Pro themes, hide branding, export) on any workspace. That covers 5 client walls per workspace — enough to test the workflow or run a small roster.
- **There are no team seats or client logins yet.** The workspace owner manages the inbox; a client can't log in separately. If you need shared access today, use one workspace per client with the client's own email.
- **No native API or Zapier/webhooks**, no white-label SaaS console, no per-client reporting exports beyond CSV/JSON.
- **No native video recording or import from Google/Facebook.** Video is a YouTube/Vimeo link on Pro (unlocked in beta).

If a client needs a dedicated white-label console with team roles today, Raveproof isn't that yet. Be upfront with them — and if you want to help shape the Agency plan, feedback from your client tests is genuinely useful.

## A repeatable client-wall QA (so it never looks amateur)

- [ ] The wall has the client's logo and accent colour — not Raveproof's brand.
- [ ] The headline reads like the client, not a template ("What our students say" vs "Real stories from our community").
- [ ] At least 3 approved, specific testimonials (before + change + detail).
- [ ] One CTA with a working link, tested on mobile.
- [ ] Theme contrast checked: text is readable on the client's background and on the embed.
- [ ] Embed tested in a private window and on a phone; page speed not degraded.
- [ ] The client knows how to approve a new submission before you leave.
- [ ] Demo data (if any used during the demo) is **not** on the live wall. Never ship fictional quotes as a client's reviews.
- [ ] Export taken and stored at hand-off.
- [ ] The client's privacy policy mentions testimonials if needed.

## FAQ

**Can one account manage walls for several clients?**
Yes, within plan limits: Free has 1 wall/1 form, Pro (unlocked free during public beta) has 5 walls/5 forms and 250 testimonials, and the Agency plan lists 25 walls/25 forms and 2,000 testimonials. Billing isn't wired yet; Agency is waitlist-only.

**Can I hide the Raveproof branding on client walls?**
Yes — hiding branding is available on Pro and above (unlocked during public beta).

**Does the embed inherit the client's fonts?**
The widget has its own styling so it looks consistent wherever it's embedded. Some basic properties (like inherited text colour in edge cases) can come from the host page, so test on the real site rather than only in a preview. If something looks off, the [embed troubleshooting checklist](/blog/embed-testimonial-wall) is the place to start.

**What happens when the client wants to leave?**
Export their testimonials as CSV or JSON (Pro; unlocked in beta), and remove the embed snippet or point the wall at a new home. The words belong to the client and their customers.

**Can I bill the client for Raveproof's subscription?**
Not yet — billing isn't live, so there's nothing to resell today. You can bill for your own setup and curation services. When billing opens (no date promised), the Agency plan and its limits are what will be listed on the pricing page.

---

**Try the workflow:** open the [fictional demo wall in Daylight](/w/fern-and-field) and its [Editorial version](/w/fern-and-field-stories) (sample content), test the [embed demo](/embed-demo), or skim [how the embed works](/blog/embed-testimonial-wall). If you want the Agency plan when it opens, join the waitlist in the Upgrade tab — no card, no date promised.
