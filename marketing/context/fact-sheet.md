---
title: Raveproof Marketing Fact Sheet & Claims Ledger
date: 2026-12-23
tags: [raveproof, marketing, context, source-of-truth]
status: active
---

# Fact Sheet & Claims Ledger

> **Every marketing agent must read this file first.** If a claim is not in the green list (or directly verifiable in the product), it does not ship. When in doubt, ask the `proof-steward` agent.

## 1. The product in one breath

**Raveproof** is a testimonial collection and wall-of-love tool for small teams, creators and agencies who want social proof without a bloated review platform.

- **Tagline:** Testimonials that sell, minus the bloat.
- **Live app:** https://raveproof.app-test2.workers.dev
- **Repo:** https://github.com/AZWALUWU/raveproof
- **Public demo wall (light):** https://raveproof.app-test2.workers.dev/w/fern-and-field
- **Public demo wall (editorial):** https://raveproof.app-test2.workers.dev/w/fern-and-field-stories
- **Public demo form:** https://raveproof.app-test2.workers.dev/c/fern-and-field-story
- **Embed demo page:** https://raveproof.app-test2.workers.dev/embed-demo
- **One-click demo dashboard:** "Try live demo" on the landing page → "Halcyon Studio (Demo)" workspace, expires after 48 hours.

One-liner: *Raveproof gives you one link to collect testimonials, one calm inbox to curate them, and a wall of love you can host or embed anywhere with one line of code.*

## 2. Verified product facts (safe to state)

### Collect
- Shareable public form at `/c/<slug>`; customers do **not** need an account.
- Fields: 1–5 star rating, written note, name, role, company, optional video link (YouTube or Vimeo).
- Honeypot spam trap and per-connection submit rate limit.
- Thank-you message is configurable.
- A workspace can also have testimonials added manually by the owner.

### Curate
- Customer submissions arrive as `pending`.
- Owner actions: approve, hide, feature (pins to the top), edit, delete.
- Tags: up to 6 tags per testimonial, each up to 24 characters, lowercased and deduplicated.
- Nothing becomes public until the owner approves it. (Manual entries by the owner are the owner's own action.)

### Design & publish
- Hosted public wall page at `/w/<slug>` with brand name, logo, accent colour, headline, subheadline, and an optional CTA button (label + link).
- Four themes: **Daylight** (light), **Midnight**, **Editorial**, **Sunset**.
- Accent colour is a six-digit hex colour.
- Hosted wall pages rewrite `<title>`, meta description, `og:title`, `og:description`, `og:url` and `og:type` per wall.

### Embed
- One container div + one script tag:
  ```html
  <div data-raveproof="fern-and-field"></div>
  <script src="https://raveproof.app-test2.workers.dev/embed.js" async></script>
  ```
- Widget renders inside a **Shadow DOM**, so host-page CSS does not leak into the widget and widget CSS does not leak out.
- Branding can be hidden on plans that allow it (Pro and above; unlocked during beta).
- `public/embed.js` is ~13 KB before gzip. **Do not claim "under 9 kB" or any other size claim.**

### Measure
- Cookieless, per-workspace, per-UTC-day aggregate counts for: `wall_view`, `widget_load`, `cta_click`, `form_view`, `form_submit`.
- Dashboard shows totals and a day-by-day series (14 days) plus form conversion = submits ÷ form views.
- No third-party ad trackers or cookies on public walls or embeds.
- **Do not claim** "GDPR certified", "CCPA compliant" or "legally compliant" — say what the product does (aggregate counters, no cookies/trackers on public walls/embeds) and let the customer's counsel decide.

### Account & data
- Email + password accounts; passwords hashed with PBKDF2-SHA256, 100,000 iterations (Cloudflare Workers' production limit) and per-user salt.
- Session cookie: `HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS, 30 days.
- Same-origin guard on cookie-authenticated mutations; Zod validation on API inputs; per-IP (hashed) rate limits on auth, demo, lead and public submission routes.
- CSV + JSON export of workspace testimonials (Pro feature; unlocked for non-Agency workspaces during beta).
- Password change and full workspace deletion (removes workspace, walls, forms, testimonials and analytics).
- One-click temporary demo workspace ("Halcyon Studio (Demo)") expires after 48 hours; expired demo workspaces are cleaned up lazily.

### Plans & beta status (as of 2026-12-23)

| | Free | Pro | Agency |
| --- | --- | --- | --- |
| Listed price | $0 | $19 / month | $49 / month |
| Walls / forms | 1 / 1 | 5 / 5 | 25 / 25 |
| Testimonials stored | 25 | 250 | 2,000 |
| Themes | Daylight | Daylight, Midnight, Editorial | All four, including Sunset |
| Video links (YouTube/Vimeo) | — | Yes | Yes |
| Hide Raveproof branding | — | Yes | Yes |
| CSV + JSON export | — | Yes | Yes |

- **Public beta:** every new workspace gets Pro-level limits and features unlocked for free while billing is not yet wired. No card is collected. Workspaces are stored on the `free` plan row and treated as Pro by the beta flag.
- **Agency:** not unlocked by the beta flag. Agency is listed with a waitlist (email capture in the Upgrade tab). Billing for Pro/Agency is **not** live.
- Billing copy on the landing page says Pro is "Billed monthly when billing opens" and Agency "Monthly, when billing opens". Never promise a billing date, never say "free forever", never say "no card required forever". Safe phrasing: "Free during public beta — no card, no countdown." / "Pro features are unlocked free while we finish billing."
- Do **not** call prices "locked in", "grandfathered" or "guaranteed".

### Demo content (fictional, always label)
- **Fern & Field** — fictional ceramics studio in Yogyakarta. Two demo walls (`fern-and-field`, `fern-and-field-stories`), 11 approved demo testimonials on the light wall (2 featured, 1 video), one demo form `fern-and-field-story`.
- **Halcyon Studio (Demo)** — one-click demo workspace with 16 sample testimonials (12 approved, 3 pending, 1 hidden, 2 featured, 1 video).
- All names, quotes and brands in the demo are **written demo content**, not real customers. In marketing copy: label them "fictional demo brand", "sample content" or "demo workspace". Never quote Fern & Field testimonials as if they were real customers of Raveproof.

### Stack & credibility
- React 19, Vite 8, Tailwind CSS v4, TypeScript 7, Hono, zod 4, Cloudflare Workers + D1, Wrangler 4.
- One Worker + one D1 database; runs on Cloudflare's free plan ($0 infrastructure).
- Tests: 21 unit tests, 155 integration checks against `wrangler dev` + fresh D1, 63 production smoke checks.
- Three self-produced launch films: 60 s promo (`videos/raveproof-promo.mp4`), 27.5 s product film from real captures (`videos/raveproof-product.mp4`), 12 s vertical loop (`videos/raveproof-engaging.mp4`).
- Payment processing is not wired. The pricing page and Agency waitlist are real; no charge can be made.

## 3. Claims ledger

### GREEN — use freely (verifiable product facts or honest first-party statements)
- "Collect testimonials with one link — no customer account needed."
- "Every submission lands in your inbox for approval before it goes live."
- "Hosted walls of love and a one-line embed."
- "Shadow DOM keeps the widget's styles separate from your site."
- "Four hand-tuned themes: Daylight, Midnight, Editorial and Sunset."
- "Cookieless aggregate analytics: wall views, widget loads, CTA clicks, form views, form submits and conversion."
- "One script tag to embed your wall on any site." / "No code needed to use the hosted wall."
- "Export your testimonials as CSV or JSON." (Pro; unlocked in beta)
- "Free during public beta. Pro features are unlocked at no cost while billing is being finished. No card required."
- "Video testimonials via YouTube or Vimeo links (Pro; unlocked in beta)."
- "Built on Cloudflare Workers + D1; runs on the free tier." (first-party architecture statement)
- "Public walls and embeds use aggregate counts only — no cookies or third-party ad trackers." (product statement)
- "Fictional demo brand Fern & Field" when referencing demo screenshots/testimonials.

### AMBER — allowed only with qualifier, date or evidence
- **Competitor prices/features** — must be verified on the competitor's own pricing/features page within the last 30 days and written with "as of <Month Year>" plus a link. Prefer not naming prices in ads; in comparison articles, date-stamp them and ask `proof-steward` to check.
- **"Faster / simpler / cheaper than X"** — only as opinion clearly framed ("We think…", "Our take:") and grounded in a specific comparison the reader can check. Never as a factual universal.
- **"No cookie banner needed"** — qualify: "Public walls and embeds don't set cookies; your own site's banners and policies still apply."
- **"Zod validated / rate limited / PBKDF2"** — accurate engineering facts; explain what they mean instead of claiming "unhackable" or "bank-level security".
- **Statistics from third-party research** — only with source name, year, link and exact figure. Never invent or round a stat to sound better.
- **"No. 1", "best", "leading", "most loved"** — avoid; if a third party actually awards/ranks Raveproof, cite it and date it. Until then, do not use.

### RED — never publish
- Fake customers, fake logos, fake quotes, fake ratings, fake "trusted by X businesses", invented revenue, invented user counts, invented growth charts, invented awards.
- Presenting Fern & Field, Halcyon Studio, or any demo testimonial as a real customer story.
- "AI-generated testimonials", "write reviews for you", or anything suggesting reviews can be manufactured. Raveproof is for genuine customer feedback only.
- "Free forever", "price locked for life", "billing launches on <date>" or fake urgency ("beta ends Friday").
- "Unlimited walls/testimonials/forms" (limits are finite and published).
- "GDPR compliant", "CCPA compliant", "ADA/WCAG compliant", "military-grade security", "unhackable", "100% secure".
- Guaranteed outcomes: "double your conversions", "get 10× more sales", "guaranteed more revenue".
- Uploading/recording video inside Raveproof (video is YouTube/Vimeo links only) or unlimited video.
- "Trustpilot/Google Reviews integration" — no such integration exists.
- Any claim that another company uses or endorses Raveproof without written permission.
- Cold outreach that pretends to be a customer, uses fake Re: threads, or breaks the recipient's anti-spam law.

## 4. Boilerplate

**5 words:** Testimonials that sell, minus the bloat.
**20 words:** Raveproof collects testimonials with one link, helps you curate them, and publishes a wall of love anywhere.
**50 words:** Raveproof is a small, focused testimonial tool. One link collects reviews from customers (no account needed), an inbox lets you approve or feature every word, and a themed wall of love goes live on its own page or embeds on any site with one script tag. Free during public beta.
**100 words:** Raveproof is a testimonial collection and wall-of-love tool for coaches, creators, agencies, indie SaaS founders and local businesses. One shareable link lets customers rate you and write a review in about a minute — no account needed. Submissions wait in a calm moderation inbox until you approve them. Approved reviews become a themed public wall of love on its own page, or embed on any site with one script tag and Shadow DOM isolation. Cookieless aggregate analytics show wall views, widget loads, CTA clicks and form conversion. Free $0 plan; Pro $19/mo and Agency $49/mo are listed for when billing opens, and during public beta Pro features are unlocked free. Built on Cloudflare Workers + D1.

**Founder bio (for bylines):** Azwa Luwu builds small, focused web products on Cloudflare's free tier — the kind of tool you can understand in a minute and ship without a committee. Raveproof is the latest: a bloat-free way to turn happy customers into proof that sells. Based in Indonesia.

## 5. Mandatory disclaimers & labels

Use these labels wherever relevant:
- Demo screenshots showing Fern & Field or Halcyon Studio: "Demo workspace with fictional sample content."
- Product film/product demo posts: "Demo uses a fictional ceramics studio (Fern & Field)."
- Comparison articles: "Competitor details checked on <date>; prices and features change — verify before buying."
- Beta mentions: "Public beta: Pro features are unlocked free while billing is not yet live."
- Any third-party statistic: "Source: <name>, <year> — <link>."

## 6. What not to say about the product (quick rewrites)

| Don't say | Say instead |
| --- | --- |
| "Get more 5-star reviews!" | "Collect real testimonials from happy customers." |
| "Replace Trustpilot/Google Reviews." | "A focused wall-of-love layer that sits beside your review tools." |
| "Unlimited testimonials." | "Up to 25 on Free, 250 on Pro, 2,000 on Agency." (Pro limits unlocked in beta.) |
| "Free forever." | "Free $0 plan. Pro features are unlocked free during public beta." |
| "Video testimonials made easy — upload today." | "Attach a YouTube or Vimeo link to a testimonial (Pro; unlocked in beta)." |
| "Zero setup, works anywhere, no code!" | "Paste one script tag on any site, or share your hosted wall link." |
| "GDPR-safe analytics." | "Cookieless aggregate counts on public walls and embeds." |
| "Trusted by 1,000+ businesses." | (Do not use until true and verifiable with permission.) |

---

*Updates to product facts, pricing or beta status must land here first, then in the message house and content. The `proof-steward` agent owns the change review.*
