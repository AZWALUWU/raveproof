---
title: Launch Reply Bank — Questions You Will Get
date: 2026-12-23
type: launch-kit
status: proofed
owner: community-manager
gate: "Use exact beta/pricing wording from fact-sheet.md. Re-check before launch; answer in your own voice."
---

# Launch Reply Bank

Short, honest replies for Product Hunt, Peerlist, X, LinkedIn, Indie Hackers and email. **Edit to sound like yourself.** One clear point per reply; never argue; never ask for upvotes. If a reply would reveal a bug, say what you'll do next and actually do it.

## Rules of thumb
- Reply within 15–30 minutes during launch hours.
- Thank → answer directly → one useful link (max one) → invite the next question.
- If you don't know, say "I don't know yet — checking" and come back.
- Never disclose a user's identity or data; never promise a date you don't control.
- Route security reports to the founder privately; don't debate exploits publicly.

---

## Pricing & beta (the most common questions)

**"Is it free?"**
> There's a Free $0 plan: 1 wall, 1 form, 25 testimonials, Daylight theme. Right now I'm in public beta, so every workspace gets Pro-level features and limits unlocked free (5 walls/forms, 250 testimonials, Midnight + Editorial themes, video links, hide branding, CSV/JSON export) while I finish billing. No card, no countdown. When billing opens, the listed prices are Free $0, Pro $19/mo, Agency $49/mo — and I'm not promising a date, because I don't have one yet.

**"What's the catch?"**
> No catch with a hidden clause: the catch is it's a beta built by one person, and billing isn't wired yet. Some things are still missing — native video upload/recording (video is a YouTube/Vimeo link on Pro), team seats, an API/Zapier/webhooks, client logins. I'd rather list them than have you find out after signing up. When billing opens, Pro and Agency will cost what the pricing page lists (no date promised yet).

**"What happens when the beta ends?" / "Will you charge my card?"**
> No card is collected during beta, so there's nothing to charge. When billing opens, Free stays $0 and Pro/Agency will be available at the listed prices ($19/mo and $49/mo). I'm not announcing a date or locking prices "forever" — when there's news, it'll be on the site and in email only to people who opted in.

**"Agency plan available now?"**
> Not yet — Agency ($49/mo, listed with 25 walls, 25 forms, 2,000 testimonials, the Sunset theme and all Pro features) is a waitlist during beta. You can join from the Upgrade tab. Meanwhile the beta unlocks Pro-level limits (5 walls/forms) free, so you can test the workflow with a handful of clients before Agency opens.

**"Why is it called Pro if I get it free?"**
> The plan names and limits are already listed so there's no surprise later. During beta the Pro-level limits are unlocked on every workspace; the pricing page is showing what will be there when billing is wired, not a fake sale.

---

## Product & demo

**"Are these real customers?"**
> The public walls (Fern & Field) and the one-click Halcyon Studio workspace are **fictional demo brands** with sample content, labelled as such in the app. They're there so you can see the flow without anyone's real words being used. Raveproof is built for genuine customer feedback only — which is also why every submission lands as pending until the owner approves it.

**"Can I see it without signing up?"**
> Yes — click "Try live demo" on the landing page for a one-click demo workspace (no account, expires after 48 hours), or open the public demo wall at `/w/fern-and-field` and the embed demo at `/embed-demo`.

**"Is there a video demo?"**
> There's a 27.5-second product film cut from real captures (on the Product Hunt gallery), plus a 60-second explainer on the landing page/GitHub README. The best demo is clicking "Try live demo" — it's 10 seconds to get into the actual dashboard.

**"Does the embed work on Webflow/WordPress/Framer/Squarespace/Shopify?"**
> It's one `<div data-raveproof="your-wall"></div>` plus one `<script src="https://raveproof.app-test2.workers.dev/embed.js" async></script>`, so it works anywhere you can paste HTML into the page. Most builders have a custom-code or embed block for that. If a builder strips scripts, the hosted wall link (or an iframe) works without code. I haven't personally run a cookbook for every builder, so if you hit something weird tell me your platform and I'll dig in.

**"How is it different from [Senja / Testimonial.to / Famewall / Trustpilot / Google Reviews]?"**
> Fair question. They're more full-featured: imports, automated invitations, native video recording, integrations, teams. Raveproof is deliberately narrower: one form → an approval inbox → four hand-tuned themes → a one-script embed, with cookieless aggregate counts and flat listed plans. If you need their extras, use them. If you want the calm path and a lower flat Pro price ($19/mo listed, vs a $29/mo starter at one of them as of Dec 2026 — check current pricing), Raveproof is worth a look. Happy to answer anything specific.

**"Is this a Trustpilot or Google Reviews replacement?"**
> No. Those are third-party review platforms with their own rules and reach. Raveproof is a wall of love you own and style, beside your review tools. You keep collecting Google reviews where they matter; you show testimonials on your own site.

**"Can customers record or upload video?"**
> Today customers can attach a YouTube or Vimeo link (Pro; unlocked in beta) — no native recording or hosting. That's on the roadmap but not shipped, so I'm not claiming it.

**"How many walls/testimonials can I have?"**
> Free is 1 wall, 1 form, 25 testimonials, Daylight theme. Pro lists 5/5/250 with Midnight, Editorial, video links, hide branding and CSV/JSON export. Agency lists 25/25/2,000 with Sunset plus all Pro features (waitlist during beta). During beta, Pro limits apply to every workspace; testimonials are finite per plan — no "unlimited".

---

## Technical

**"Why Shadow DOM?" / "How do you stop CSS clashes?"**
> The widget renders inside a Shadow DOM so the host page's CSS doesn't leak into the wall and the wall's CSS doesn't leak out. The snippet is one container div plus one async script tag. It's not magic: strict CSPs or script-stripping builders can still block it, in which case the hosted wall link or an iframe works.

**"Does it set cookies? Do I need a cookie banner?"**
> Public walls and embeds don't set cookies and don't load third-party ad trackers; they record aggregate counts only. The logged-in dashboard does use a session cookie for auth. So "cookieless" applies to public walls/embeds, not "no cookies anywhere". Your own site's banners and policies are separate — and I'm not making legal claims like "GDPR compliant".

**"What analytics do you get?"**
> Six cookieless aggregate counters per workspace per UTC day: wall views, widget loads, CTA clicks, form views, form submits, and form conversion (submits ÷ views), with a 14-day series in the dashboard. No per-visitor profiles, no attribution by channel, no heatmaps. It's enough to see whether the wall is working without tracking people.

**"What stack?"**
> React 19 + Vite 8 + Tailwind v4 on the front, Hono on Cloudflare Workers, D1 (SQLite) for data, TypeScript, zod validation. One Worker + one D1 database; no KV/R2/Queues/Durable Objects. Runs on Cloudflare's free tier at current scale. Repo: github.com/AZWALUWU/raveproof.

**"How is auth secured?"**
> Email/password with PBKDF2-SHA256 at 100,000 iterations (the Workers production cap) and per-user salt; HttpOnly/SameSite=Lax/Secure-on-HTTPS session cookies; same-origin guard on cookie-authenticated mutations; zod validation on inputs; per-IP hashed rate limits on auth, demo, lead and public submission routes. It's sensible small-app security, not "unhackable" — if you spot something, email me privately.

**"How big is the embed script? Will it slow my site?"**
> The script loads with `async`, so it doesn't block rendering, and the widget pulls your wall's public data. I'm not going to quote a misleading size figure — measure it on your own site's network panel if that's a hard requirement.

**"Do wall pages get OG tags / rich previews?"**
> Yes — hosted `/w/<slug>` pages rewrite title, meta description, og:title, og:description, og:url and og:type per wall from the Worker. Sitemaps and custom domains aren't done yet.

**"What's it built on Cloudflare — any gotchas?"**
> The biggest one: PBKDF2 on Workers caps at 100,000 iterations, so that's what I use; D1 is SQLite so I keep queries simple and indexed; static assets are served by the Worker with `run_worker_first` only for `/api/*` and `/w/*`. If you've hit weirdness with D1 or Workers embeds, I'm all ears.

**"Is the code open?"**
> The repo is public (github.com/AZWALUWU/raveproof) — no license file yet, so all rights reserved by me for now. You can read everything and file issues.

---

## Feedback & criticism

**"Looks nice, but I'd never use it because [missing feature]."**
> That's useful — thank you. What's the job you'd need it for? If it's native video recording, team seats, imports or an API, those aren't built yet and I'd rather be straight about it than pretend. I'm noting your use case so I can decide what to build next.

**"Another testimonial tool? Why?"**
> Fair. I'm not trying to out-feature the leaders — they're bigger and more complete. I'm making the narrow case: one link, you approve every word, a wall that looks like you, one script tag, no cookies on public walls/embeds, flat listed pricing, and honest beta status. If that's the part you care about, the demo shows it in under two minutes.

**"The demo content isn't real — is anything real here?"**
> The product is real and live; the demo brands are not. Fern & Field and Halcyon Studio are labelled fictional sample content so you can see a populated wall without me borrowing anyone's words. Real customer testimonials for Raveproof will only go up with written consent — none yet, so there are none claimed.

**"Feature request: [X]."**
> Love it. Added to the list. No promises on timing — I'm a solo builder in public beta — but I'll post in the changelog/README if it ships. If it's a bug rather than a feature, email me the steps and I'll fix it first.

**"Found a bug: [X]."**
> Thanks for catching that — sorry it got in the way. [If quick fix] I'm pushing a fix now and will reply when it's live. [If not] Can you share browser/device and what you clicked just before? I'll reproduce and follow up. Logging it now.

**"Your copy says [something you think is misleading]."**
> Thanks for flagging it — genuinely. I've checked against the facts: [explain]. If it still reads wrong, tell me the exact line and I'll rewrite it. I'd rather fix a sentence than lose trust over it.

**"This is AI-generated slop."**
> Fair challenge — I'm using AI to help draft, edit, and QA, and I'm accountable for every claim that ships. If something sounds generic or off, point at the line and I'll rewrite it in my own words or cut it. The facts about the product are checked against the actual app and pricing page.

---

## Press / partnership / privacy

**"Can you do a demo walkthrough / podcast / interview?"**
> Happy to if the audience overlaps with coaches, agencies, indie founders or local businesses. Email [founder email] with a couple of dates and what you'd like to cover. I can share real numbers only where they're measured — and the honest beta story.

**"Do you have an affiliate program?"**
> Not yet. Billing isn't wired, so there's nothing to pay commissions from. If you're an agency or builder interested in testing walls for clients, I'd love feedback first — that's more useful to me than a referral signup right now.

**"Can I get my workspace data deleted?"**
> Yes — the dashboard has full workspace deletion, which removes the workspace, walls, forms, testimonials and analytics. Closing the demo tab isn't enough on its own; demo workspaces expire after 48 hours and are cleaned up lazily.

**"Do you claim GDPR compliance?"**
> I can tell you exactly what it does: public walls and embeds use aggregate counters only, with no cookies, per-visitor identifiers or third-party ad trackers; accounts use a session cookie; data can be exported (CSV/JSON) or deleted with the workspace. Whether that meets your obligations depends on your jurisdiction and your whole site — I don't make compliance claims; I'd talk to your counsel.

---

## Internal escalation
| Situation | First action | Owner |
| --- | --- | --- |
| App down / broken link | Reply with status, fix, post update | founder |
| Security report | Move to private email, thank, fix, disclose responsibly | founder |
| Legal/compliance question | Use fact-sheet phrasing; don't interpret law | founder + proof-steward |
| Abusive/bad-faith comment | Don't take the bait; reply once with facts or ignore; never delete legitimate criticism | community-manager + founder |
| Press/partnership | Gather details, reply within 24 h | founder |
