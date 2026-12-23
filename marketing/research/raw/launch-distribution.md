---
title: "Raveproof: Zero-Budget Launch & Distribution Playbook"
date: 2026-12-23
tags:
  - raveproof
  - marketing
  - launch
  - distribution
  - research
status: research
---

# Raveproof: Zero-Budget Launch & Distribution Playbook

**Prepared:** 23 December 2026 · **Budget:** $0 · **Scope:** research and planning only. No product, campaign, or project files were changed.

## 1. Executive summary

Raveproof is live, usable, and honest about being unfinished. That is enough to launch if the campaign sells one narrow promise and refuses every shortcut that would trade trust for a short spike.

1. **Lead with the promise, not the feature list:** *"Testimonials that sell, minus the bloat."* Explain it in one breath: shareable form → moderation inbox → hosted wall → one-line embed. The cookieless, Shadow DOM embed is the sharp edge.
2. **Product Hunt is the anchor event, not the whole plan.** Aim for **Wednesday, 13 January 2027** (12:01 AM Pacific = 3:01 PM WIB), using a personal account and a Product Hunt page that is ready two weeks early.
3. **Win the free launch directories first.** Submit to **Uneed's free waiting line** and **Startup Stash's free listing application** on Day 1, launch on **Peerlist Launchpad** the week of 11 January, and add **Fazier Free** and **TinyLaunch Free** only if their free requirements fit. **Skip BetaList** (paid-only) and **DevHunt** (developer-tools-only).
4. **Treat Hacker News as optional.** A Show HN only works with a technical, personal, signup-free trial and a founder who answers every comment. If that story is not ready, skip it.
5. **Do not drive-by post on Reddit or Indie Hackers.** Reddit requires authentic participation and subreddit-specific compliance. Indie Hackers rewards stories and lessons, not "please try my tool" posts.
6. **Launch after feedback, not before.** Tally and Plausible both had months of early users, outreach, and public updates before their launches became useful spikes. Use the first two weeks to get 5–10 real feedback conversations.
7. **Use Raveproof to collect Raveproof's own proof.** Ask beta users for permission to quote feedback, log consent, then show those real words. Never present Fern & Field's fictional demo quotes as customers.
8. **Make the free embed the long-term distribution loop.** Like Tally's "Made with Tally" badge, the credit on free embedded walls is a permanent, passive discovery surface. Keep it.
9. **Protect the "no cookies" claim.** Public walls and embeds use cookieless aggregate counters; the dashboard uses normal session cookies. Say "no cookies on public walls or embeds," never "no cookies anywhere," and do not add retargeting pixels.
10. **Measure activation, not applause:** demo workspaces started, walls created, testimonials approved, embed snippets copied, real embeds verified. Upvotes are a vanity metric.

## 2. Ground truth: what Raveproof can and cannot claim

**What is true and usable now**

- **Live product:** `https://raveproof.app-test2.workers.dev` with shareable forms, moderation inbox, hosted walls, one-line Shadow DOM embed, CSV/JSON export, and aggregate counters.
- **Demo surfaces:** wall `https://raveproof.app-test2.workers.dev/w/fern-and-field`, editorial wall `/w/fern-and-field-stories`, form `/c/fern-and-field-story`, embed demo `/embed-demo`. The landing-page "Try live demo" creates a temporary Halcyon Studio workspace for 48 hours.
- **Plans:** Free $0, Pro $19/mo, Agency $49/mo, with an Agency waitlist. **Billing is not wired.** During public beta, Pro-level features are unlocked free; nothing can be charged.
- **Stack:** React 19 + Vite 8 + Tailwind v4 + Hono on Cloudflare Workers + D1; $0 infrastructure at current scale.
- **Privacy model:** public walls and embeds use cookieless aggregate counters; there are no per-visitor identifiers, cookies, or fingerprinting on those surfaces.

**What must not be claimed**

- No real customer logos, real customer count, revenue, or "trusted by" claims exist yet.
- The Fern & Field wall uses **11 fictional demo testimonials**; Halcyon Studio Demo uses **16 sample testimonials**. Label them as demo data everywhere, including Product Hunt gallery captions.
- No trademark clearance has been done for "Raveproof"; treat the name as provisional.
- Do not say "GDPR compliant," "unlimited," or "free forever." Say "public beta," "Pro features free while billing is unfinished," and "cookieless aggregate counts on public walls and embeds."
- Product Hunt featuring guidelines exclude waitlisted products "unless immediate access is provided" and products that are not live. Raveproof is live; the Agency waitlist is only a secondary plan, so do not lead with it.

**Assets already built**

| Asset | Best use |
| --- | --- |
| `videos/raveproof-product.mp4` — 27.5 s, 1920×1080, real app captures | Product Hunt gallery video, X/LinkedIn launch post, follow-up email to warm prospects |
| `videos/raveproof-engaging.mp4` — 12 s, 1080×1920, 60 fps loop | Shorts/Reels/TikTok, X, Peerlist and LinkedIn teaser; caption every post with "demo data is fictional" |
| `videos/raveproof-promo.mp4` — 60 s explainer, 1920×1080 | Indie Hackers/YouTube embed, demo follow-ups, a short "how it works" post |
| `docs/landing.png`, `form.png`, `dashboard-inbox.png`, `dashboard-analytics.png`, `wall-fern-and-field.png`, `wall-editorial.png`, `embed-demo.png`, `dashboard-upgrade.png` | Product Hunt 1270×760 gallery, directory listings, carousel posts; add mobile crops from `docs/*mobile*` |
| Product Hunt copy limits | Tagline ≤60 chars; description ≤500; at least one 1270×760 image; 240×240 logo; Maker comment ≤5,000 chars |

## 3. Channel map: what to use, what to skip

All details below were checked on official pages on 23 December 2026. Prices and thresholds can change; re-check on the day.

| Channel | Cost for this plan | Rules / mechanics that matter | Raveproof play |
| --- | --- | --- | --- |
| **Product Hunt** | Free | Personal account with verified email; company/brand accounts cannot submit or comment. Maker can self-hunt. Goes live 12:01 AM Pacific for a full day; schedule up to 30 days ahead. Featuring is editorial. No asking for upvotes, no upvote-gated contests, no pay-for-votes, no mass DMs or copy-paste spam. | Anchor launch **Wed 13 Jan 2027**. Build profile and draft in Week 1; use 4–5 gallery images, embedded 27.5 s product video, and a substantive pinned Maker comment asking for feedback. Reply to every comment. |
| **Peerlist Launchpad** | Free | Launch window opens Monday weekly; runs one week. Individual profile only (real name + photo); verified profile required. Ranked by aggregate score (upvotes, qualitative comments, views, link visits, traction); first two days are randomized. Only top 5 weekly projects get a backlink. Zero tolerance for asking upvotes by DM/comment or over-sharing. | Launch during the week of **Mon 11 Jan**. Ask for feedback and share on other platforms; never ask for upvotes. Reply to comments with substance. |
| **Uneed** | Free waiting line | Queue date "at least 50 days out." An upvote score of **10** keeps the listing published; **20** earns the do-follow backlink. Paid options: Fast-track $19.99 (~14 days), Skip-the-line $39.99. Vendor claims a 77 DR domain. | Join free line **Day 1**, expect a late-February slot. Do not recommend paying at $0 budget. Ask for genuine feedback on launch day. |
| **Fazier** | Basic Free | Reviewed and listed within 30 days; homepage featured only if selected. **Requires a backlink to Fazier on your homepage or footer.** Top-3 backlink only for top 3 daily products. Paid Lite $29 sale / Premium $49 sale skipped. | Submit Day 1 **only if** adding a small homepage/footer link is acceptable. Verify the listing's actual link attributes before claiming SEO value. |
| **TinyLaunch** | Standard Free | Free launches can stay on homepage multiple days in the queue; top 3 get badge and high-authority backlink. Dofollow backlink for top 3 requires embedding the TinyLaunch badge with a dofollow link. Premium $39 skipped. | Submit in early January. Use badge/backlink only if comfortable linking from the site. |
| **Startup Stash** | Free application | Paid plans are $299–$599 one-time; a free listing application exists, is editor-reviewed, can take weeks, and is selective. | Apply free on Day 1. Do not pay. |
| **Indie Hackers** | Free | Community built on transparent founder stories and feedback. Homepage rewards posts with metrics/lessons. No explicit self-promo ban found; norms strongly favor story-first. | Publish two build-in-public posts: Week 1 (architecture/why) and Day 23 (real launch numbers). Link only if useful; ask questions. |
| **Reddit** | Free | Sitewide Rule 2: abide by community rules, participate authentically, no spam or content manipulation. Rule 5: be authentic, no misleading impersonation. Per-subreddit rules could not be fetched (Reddit returned 403), so read each subreddit manually. | Do not launch-post until the account has genuine history in the chosen subreddit. Prefer feedback-first posts in subs that allow them; use designated promo threads where required. |
| **Hacker News (Show HN)** | Free | Show HN is for something users can try, non-trivial and personal; not for blogs, landing pages, newsletters, or waitlists. Founder should be present; title must begin "Show HN"; no soliciting upvotes/comments, no deleting and reposting, no generated/AI text, no editorialized titles. | Optional Day 22. Use a technical, honest first comment about Cloudflare Workers/D1, Shadow DOM isolation, and cookieless counters. The live demo must be usable without email. |
| **BetaList** | Paid only | Official FAQ: "All submissions are paid. There is no free submission option." Plans run roughly 1–14 days on site; prices appear only at the end of the submission form; declined submissions are refunded. | **Skip at $0.** |
| **DevHunt** | Free/paid | Launchpad for developer tools. | **Skip** — not a developer-tool product. |
| **MicroLaunch** | Freemium (free path unverified) | Paid Pro launch was listed at $39–$49 (sale pricing shown); premium packs include 30-day promotion and directory submission. Free-submission path could not be confirmed. | **Park.** Revisit only after confirming a free submission flow. |
| **SaaSHub / AlternativeTo / G2 / Capterra** | Not verified | SaaSHub and AlternativeTo returned 403 from this network; review platforms need real customers and genuine reviews. | Post-launch only, once real reviews exist. Never seed reviews. |

## 4. Community and self-promotion guardrails

- **Product Hunt:** Success comes from real engagement, not upvotes alone. The Help Center explicitly says "Ask for feedback, never for upvotes." Upvote-gated giveaways, paying for votes, fake accounts, mass DMs, scraped email, copy-paste spam, and self-promotion in comments are prohibited. Launch updates and educational posts belong in the Product Forums, not forced comment spam.
- **Peerlist:** "Zero tolerance for spamming" includes DMs to strangers with launch links, over-sharing launch links on Scroll, and unsolicited comments asking for upvotes. SEO agencies are barred from launching on clients' behalf. Use a personal profile, add the project, and answer feedback.
- **Hacker News:** The community is allergic to marketing language. Show HN should be written by the founder, not generated copy; never ask friends to upvote. If the post is a "Show HN," the product must be reachable and useful immediately. If comments turn hostile, respond once with facts and move on.
- **Reddit:** Rule 2 and Rule 5 are the baseline. Subreddits add their own age/karma requirements, link bans, weekly promo threads, and title rules; some require mod approval. Spend Week 1 reading the exact rules of 2–3 relevant subreddits on the live site and only participate where Raveproof is genuinely relevant. Build comment history before mentioning it. One removed post can get the domain banned.
- **Indie Hackers:** Do not post "check out my tool" without context. Write what was built, why, what it costs, what went wrong, and what question is unresolved. Indie Hackers' own about page describes a place for founders to share stories transparently; follow that contract.

## 5. What real builders did — and what transfers

| Example | Verified facts | Transferable move |
| --- | --- | --- |
| **Tally** (forms) | Year-1 post (Oct 2021): shared MVP Aug 2020; Product Hunt launch March 2021 was "instrumental" in exposure; reached 11,000 users, $5K MRR and 200 paying users with **no money spent on marketing**. It cold-outreached hundreds of creators and founders found via Product Hunt/Twitter, asking for **feedback**; those who replied became early users. A 2025 retrospective credits a product-led loop: free product → word of mouth → "Made with Tally" badges → Pro conversions, plus public roadmap and daily user contact. | Launch after early users exist. Cold outreach is a feedback channel first. Make the free embed/badge carry your name. |
| **Plausible** (analytics) | Public beta launched on **Indie Hackers** (Jan 2019) and early users came from build-in-public updates, blog posts, and Twitter. "We've never paid to advertise"; growth came from word of mouth and content. Product Hunt launched in **Aug 2020**, when MRR was already about $4k. Hit $1M ARR in June 2022 with 7,000+ paying subscribers and a team of four; About page now says 23,000+ paying subscribers, no outside funding. | Publish useful non-promotional content and build in public. Use Product Hunt as an amplifier after validation, not as the first validation. |
| **Senja** (testimonials) | About page claims 20,000 creators, SaaS companies, and freelancers use Senja, with a small remote team led by founder Oliver Meakings. Site operates a free "Social Proof Score" quiz, 30+ review import sources, use-case landing pages (SaaS, coaches, agencies, ecommerce, etc.), comparison pages, templates, webinars/office hours, partner and affiliate programs. | Category SEO + free tools + import from where proof already lives + partner program. The customer count is a vendor claim, not independently audited. |
| **Testimonial.to** | Homepage claims 50,000+ businesses, offers a free start, and displays a ready embed snippet and Wall of Love. It runs 100+ integrations, free tools (testimonial questions generator, case study generator), customer stories, and an affiliate program. | Embed-first distribution, integration and "free tool" SEO pages, affiliate enablement. Customer count is a vendor claim. |
| **Famewall** | About page: solo founder Goutham Jay built Famewall after struggling with existing testimonial tools; claims 10,000+ businesses. Positioned around "one link to collect, import existing proof from 25+ platforms, lightweight widget"; runs a blog with customer stories and guides, free tools, and an affiliate program. | Narrow the job to collect + import + display; use customer stories and practical guides as an SEO/content engine. Customer count is a vendor claim. |

**The pattern is boring and repeatable:** Tally and Plausible spent months earning early users before launch day, then used launches to amplify momentum. The testimonial leaders built always-on discovery surfaces — use-case pages, free tools, integrations, importers, comparison pages, embeds, and affiliates. Raveproof does not need new features this month; it needs its own proof, useful pages, and repeated distribution. The free embedded credit is Raveproof's equivalent of Tally's badge.

## 6. Positioning, hooks, and asset plan

**Primary narrative:** "I built a testimonial tool that does the four things that matter — collect, moderate, display, embed — without a cookie banner or a bloated review suite. It runs on Cloudflare's free tier, and Pro is free during public beta because billing isn't wired yet."

**Hooks that fit Raveproof**

- "Testimonials that sell, minus the bloat."
- "One form → one calm inbox → four wall themes → one line of embed code."
- "No cookies. No trackers. Just aggregate counts on your public wall." (Add: public walls and embeds only.)
- "I'm building Raveproof in public from Indonesia on $0 infrastructure. Here's what I'm learning — including the parts that don't work."
- "Demo data is clearly labeled. Your testimonials will be your customers' real words."

**Claims to avoid**

- "No cookies anywhere" (dashboard auth uses cookies).
- "GDPR compliant," "unlimited," "free forever," "trusted by thousands."
- "Agency plan available now" (it is waitlist-only; billing is mocked).
- Any implied endorsement by Fern & Field, Halcyon Studio, or their fictional testimonials.

**Asset plan:** Product Hunt gets the 27.5 s product film plus 4–5 static images at 1270×760 and the landing hero. X/LinkedIn get the 12 s vertical loop as native video and 2–3 image carousel. Indie Hackers gets the 60 s promo embedded in the architecture post. Every gallery image that contains Fern & Field or Halcyon gets a tiny caption: "Demo workspace — fictional sample data."

## 7. The 30-day plan: 24 Dec 2026 → 22 Jan 2027

**Launch day:** Wednesday, 13 January 2027. Product Hunt goes live at **12:01 AM PT = 3:01 PM WIB** and runs until **2:59 PM WIB on 14 January**. (PT = WIB − 15 hours in January.)

### Week 1 — Days 1–7 (24–30 Dec): get listed and get ready

- **Day 1 (Thu 24 Dec):** Create the Product Hunt personal profile (real name, photo, verified email) and start a draft. Join Uneed's free queue. Apply for Startup Stash's free listing. Complete Peerlist profile verification and add Raveproof as a project.
- **Day 2 (Fri 25 Dec):** Assemble the Product Hunt gallery: logo, 1270×760 images, product film, tagline, 414-character description, Maker comment. Check every link on desktop and mobile.
- **Day 3 (Sat 26 Dec):** Read live rules for 2–3 subreddits you might use. Begin genuine participation: 5 helpful comments across Product Hunt, Peerlist, Indie Hackers, or X — no links.
- **Day 4 (Sun 27 Dec):** Build a 50-person outreach list: makers, coaches/course creators, freelancers, agencies, and local businesses. One line each on why they fit. No scraped lists.
- **Day 5 (Mon 28 Dec):** Publish a story-first post on Indie Hackers or Peerlist: why you built a calmer testimonial tool, the Cloudflare Workers + D1 architecture, what you're unsure about. Ask one specific question.
- **Day 6 (Tue 29 Dec):** Post the 12-second vertical loop on X/LinkedIn with a "what's confusing?" ask. Send 10 warm contacts a feedback-only message.
- **Day 7 (Wed 30 Dec):** Log feedback, fix urgent clarity bugs, rest.

**Exit gate:** Product Hunt draft scheduled for 13 Jan; Uneed and Startup Stash submitted; 10 warm feedback asks sent; at least 3 replies.

### Week 2 — Days 8–14 (31 Dec–6 Jan): turn feedback into proof

- **Days 8–9:** 20 personalized outreach touches offering to set up a free demo wall; ask for 10 minutes of feedback, not a purchase.
- **Day 10:** Fix only the top three friction points found in conversations. No new features this week.
- **Day 11:** Ask 3 happy testers for permission to quote them (use the consent template in §9). If granted, collect exact wording and embed real proof where appropriate.
- **Day 12:** Submit Fazier Basic if a footer/homepage backlink is acceptable; submit TinyLaunch Standard Free.
- **Day 13:** Final Peerlist project check; prepare to launch in the Monday 11 Jan window.
- **Day 14:** Product Hunt dry run: page, video, gallery, links, UTM URLs, demo workspace, and a reply bank for predictable questions (pricing, cookies, demo data, Agency waitlist).

**Exit gate:** 5 real feedback conversations; 2 consented quotes; Fazier and TinyLaunch submitted; Product Hunt link-ready.

### Week 3 — Days 15–21 (7–13 Jan): launch week

- **Day 15 (Thu 7 Jan):** 10 more outreach touches. Publish one practical post only if it is genuinely useful: e.g., "The three-question testimonial form I use" or "What beta testers told me about collecting testimonials" (only if real feedback exists).
- **Day 16 (Fri 8 Jan):** Write the reply bank and launch-day schedule. Re-check Product Hunt rules once more.
- **Day 17 (Sat 9 Jan):** Rest. Schedule social drafts; confirm UTM links.
- **Day 18 (Sun 10 Jan):** Verify Product Hunt schedule, Peerlist readiness, and demo links. No mass DMs.
- **Day 19 (Mon 11 Jan):** **Peerlist launch.** Share the 12 s loop, answer every comment with substance, and ask for feedback — not upvotes.
- **Day 20 (Tue 12 Jan):** Final Product Hunt check. Send a heads-up only to people who explicitly asked to be kept posted. Sleep plan for launch day.
- **Day 21 (Wed 13 Jan) — Product Hunt launch day (all times WIB):**
  - **2:30 PM:** Open Product Hunt page, Maker comment, UTM links, and reply bank.
  - **3:01 PM (12:01 AM PT):** Go live; post the pinned Maker comment immediately; reply to first comments.
  - **3–11 PM:** Reply within 15 minutes; at about **9 PM** (8 AM PT) share one X/LinkedIn post with the PH link asking for feedback. Never ask for upvotes.
  - **3 AM–2:59 PM next day:** Cover US morning and afternoon; keep replies useful; log every question and bug.
  - **3 PM Thu 14 Jan:** PH day ends. Post a thank-you reply/update; archive the feedback.

**Exit gate:** every comment answered; zero upvote requests sent; no unsolicited DMs; at least 2 real tester conversations started.

### Week 4 — Days 22–30 (14–22 Jan): harvest and compound

- **Day 22 (Thu 14 Jan):** Optional **Show HN** at 9 AM ET (9 PM WIB) with a technical, honest first comment. Skip if the demo is not signup-free or the story is not ready.
- **Day 23 (Fri 15 Jan):** Publish a transparent results post on Indie Hackers/X/Peerlist: real visitors, signups, walls, embeds, what failed. Follow up personally with everyone who asked for onboarding help.
- **Days 24–25 (Sat–Sun 16–17 Jan):** Onboard new users, monitor form spam/moderation, collect consented feedback, rest.
- **Day 26 (Mon 18 Jan):** Outreach wave 2: 30 prospects, each with one specific observation about their current testimonial section or website.
- **Day 27 (Tue 19 Jan):** Partner outreach to 10 agencies, web studios, or freelancers (see §9).
- **Day 28 (Wed 20 Jan):** Publish one useful piece: a testimonial-page teardown or "how to ask for a testimonial" guide. Use only real, permitted examples.
- **Day 29 (Thu 21 Jan):** Update listings with consented real testimonials, fix top friction, answer all outstanding feedback.
- **Day 30 (Fri 22 Jan):** Scorecard review; double down on the channel with the best activation rate; set the next 30-day target.

**Exit gate:** at least 2 real embedded walls live, 5 consented Raveproof testimonials collected, every comment answered, and one channel with a positive activation signal.

## 8. Copy templates

**Product Hunt tagline (40/60 chars):**
> Testimonials that sell, minus the bloat.

**Alternative tagline (56/60 chars):**
> Collect, curate, and embed testimonials without cookies.

**Product Hunt description (under 500 chars):**
> Collect, curate, and embed testimonials without cookies. Raveproof gives you one shareable form, a calm moderation inbox, hosted walls in four themes, and a one-line Shadow DOM embed. Public walls and embeds are cookieless and show aggregate counts only. For solo founders, freelancers, coaches, and small studios. Built solo on Cloudflare Workers + D1; public beta means Pro features are free while billing is unfinished. Demo workspace uses clearly labeled fictional data.

**Product Hunt Maker comment (edit into your own voice; do not paste AI copy):**
> Hey Product Hunt, I'm [Name], a solo founder in Indonesia. I built Raveproof because collecting a few honest testimonials should not require a giant review suite or a cookie banner.
>
> Raveproof does four things: one shareable form for customers; one moderation inbox where nothing publishes until you approve it; hosted walls in four themes; and a one-line Shadow DOM embed that will not leak styles into your site. Public walls and embeds use cookieless aggregate counters.
>
> It is for solo founders, freelancers, coaches, and small studios that want a credible wall of love without a 14-tab dashboard.
>
> Honest status: this is a public beta. Pro features are unlocked free while I finish billing, and Agency is waitlist-only. The showcase studio (Fern & Field) is fictional demo content and is labeled as such. You can try the demo workspace without creating an account.
>
> I would love specific feedback: is the form → inbox → wall → embed flow clear in under two minutes? Does the embed look native on your site? What would stop you from using it?
>
> No need to upvote — a bug report or a blunt "I don't get X" is more useful. I'll be here all day answering questions.

**Show HN title (60 chars):**
> Show HN: Raveproof – collect and embed customer testimonials

**Show HN first comment (shorten/edit to sound like you):**
> I'm [Name], a solo founder in Indonesia. Raveproof is a testimonial tool: one shareable form, a moderation inbox, a hosted wall, and a one-line Shadow DOM embed. Public walls and embeds use cookieless aggregate counters; the dashboard uses normal auth cookies.
>
> It runs on Cloudflare Workers + D1 and costs $0 at current scale. Billing is not wired yet, so Pro features are free during the public beta. Demo content is fictional and labeled in the UI. You can try the live wall/form without an account, and the temporary demo workspace is one click.
>
> I would value technical feedback on the Shadow DOM isolation, the aggregate-only analytics model, and anything fragile in the Cloudflare setup. I'll stick around to answer questions.

**X/LinkedIn — pre-launch build-in-public post:**
> Most testimonial tools are turning into review suites. I built the opposite: one form, one moderation inbox, four wall themes, one line of embed code. No cookies on public walls or embeds — only aggregate counts.
>
> Stack: React 19 + Hono + Cloudflare Workers + D1. Infrastructure bill so far: $0.
>
> Public beta: Pro features are free while billing is unfinished. I'm launching on Product Hunt on 13 January, and I'll share the numbers whether they're good or bad. Here's the 12-second loop: [video]. What's confusing about it?

**X/LinkedIn — launch day post:**
> Raveproof is live on Product Hunt today: "Testimonials that sell, minus the bloat."
>
> One form → one calm inbox → four wall themes → one-line embed. Public walls and embeds are cookieless. Pro is free during public beta; billing isn't wired yet.
>
> If you have two minutes, try the embed demo and tell me what's unclear: [link]. Feedback beats upvotes.

**Indie Hackers post hook:**
> I built a testimonial tool on Cloudflare's free tier ($0 infra) because I hated how heavy the category felt. It's live, billing isn't wired, and I'm launching on Product Hunt on 13 Jan. Here's the architecture, what 10 beta conversations taught me, and the numbers I'll publish whether it works or not. What would you want to know before embedding a testimonial wall on your site?

## 9. Outreach, partnerships, and the consent flywheel

**Rules of engagement**

- **Small and specific beats large and automated.** Build a 50-contact list from people whose products or websites you genuinely understand. No purchased lists, no scraped email blasts, no copy-paste mass DMs.
- **Ask for feedback, not favors.** Never ask for upvotes, reviews, or shares in direct messages. Product Hunt, Peerlist, and Hacker News all prohibit it, and it contaminates your signal.
- **Two touches maximum.** One initial message, one bump after 4–5 business days, then stop. Include an opt-out in email. Follow CAN-SPAM basics: truthful subject/header, sender identity, and a working opt-out ([15 U.S.C. § 7704](https://www.law.cornell.edu/uscode/text/15/7704)). In the EU/UK, check GDPR lawful basis ([Art. 6](https://gdpr-info.eu/art-6-gdpr/)) and local ePrivacy consent rules before cold emailing; when in doubt, stick to X/LinkedIn/DM or warm intros. This is not legal advice.
- **Disclose your interest and stage.** Say you are the founder, it is a free public beta, and payments are not wired.
- **No fake reciprocity.** Do not offer discounts, beta access, or anything else conditioned on an upvote, review, or positive sentiment. FTC 16 CFR § 465.4 prohibits compensation conditioned on reviews expressing a particular sentiment.

**Cadence:** Week 1 — 10 warm feedback asks. Week 2 — 20 targeted prospects. Week 3 — 10 more. Week 4 — 30 prospects plus 10 partners. Batch 10 per day, always personalizing the first line.

**Template 1 — Maker / founder feedback DM (X or LinkedIn, under 80 words):**
> Hey [Name] — I saw [specific product/page] and noticed [specific testimonial section or launch]. I'm building Raveproof, a no-cookie testimonial wall (one form → inbox → one-line embed). Not selling anything: could I get 10 minutes of feedback on whether this fits [product]? I'll set up a free demo wall for you to test. Either way, happy to share what I learn from 10 other founders.

**Template 2 — Agency / web studio email (only where permitted):**
> Subject: Free beta: embeddable testimonial walls for client sites
>
> Hi [Name], I'm [Founder], a solo developer in Yogyakarta, Indonesia. I built Raveproof, a testimonial tool your clients can use to collect and approve quotes, then embed on any site with one script tag. It uses Shadow DOM so your page styles stay intact, and public walls/embeds are cookieless with aggregate counts only.
>
> During public beta, Pro features are free; billing isn't wired yet. I'm looking for five agencies to test a client wall and tell me what's missing before I build the Agency plan (currently a waitlist). Want me to set up a sample wall matching a client's site? Demo: [link].
>
> If this isn't relevant, reply "stop" and I won't follow up. [Founder name] · [website] · Yogyakarta, Indonesia

**Template 3 — Local studio / small business DM:**
> Hi [Name] — your [product/work] looks great. I'm building Raveproof, a simple way for small studios to collect testimonials with one form, approve the ones they like, and show them on a wall or website. It's free during beta. Can I set up a demo wall for [Studio] so you can see how it would look? No obligation — I'd just love feedback from someone who actually talks to customers face to face.

**Template 4 — Consent-based testimonial ask (after a beta user gives feedback or embeds a wall):**
> Thanks again for testing Raveproof. Would you be okay with us quoting your feedback on our site and linking to [Product]? You can absolutely say no. If yes, reply with the exact wording you're comfortable with and confirm whether we may use your name and/or logo. We'll fix typos only and never change your meaning. Our draft: "[exact quote]."

Log every yes in a simple sheet: name, product/URL, exact quote, name/logo permission, date, channel, and whether they want to see it before publishing. Do not publish screenshots of private chats. Do not "improve" quotes. Never use Fern & Field's fictional testimonials as Raveproof's own.

**Partner motion:** target 5–10 agencies, web designers, and local web studios; offer free Pro during beta, a direct line to the founder, and priority input on the Agency plan. Because billing is not wired, be explicit that there is no affiliate payout yet. Ask for one client wall trial and brutally honest feedback, not a public endorsement. Avoid exclusivity or promises you cannot keep.

**Flywheel:** collect feedback → ask permission → publish real quote → link back → tell the tester it is live → they share it with their audience. This is Raveproof dogfooding its own value proposition.

## 10. Metrics and decision gates

Track weekly, not hourly:

- **Outreach:** contacts, replies, conversations, and permission-based testimonials.
- **Activation:** demo workspaces started, accounts registered, walls created, testimonials approved.
- **Distribution:** embed snippets copied, live embedded walls confirmed (ask or visually check), directory launches completed.
- **Launch:** Product Hunt comments answered, Peerlist feedback received, referral traffic by UTM, signups attributed by a simple "How did you hear about us?" question in follow-up.
- **Decision gate (Day 30):** continue any channel that produced at least 5 activated workspaces or 3 live embeds; drop channels that produced only upvotes and no activation. Set the next target: 5 verified embedded walls, 5 consented testimonials, 1 published case study.

Use platform dashboards and app counters; do not install third-party trackers on public walls or embeds just for launch tracking — it would contradict the cookieless promise.

## 11. Risk register

| Risk | Why it matters | Guardrail |
| --- | --- | --- |
| **Product Hunt manipulation** | Asking for upvotes, mass DMs, pay-for-votes, fake accounts, or upvote-gated giveaways can remove the launch and ban the account. | Personal account only; ask for feedback; no mass messages; reply to all comments; no giveaway conditions. |
| **Hacker News backlash** | Promo language, upvote requests, reposting after deletion, or AI-sounding comments get flagged. | Optional launch only; technical first comment; answer questions; no friend solicitation; do not delete and repost. |
| **Reddit ban** | Subreddit rules vary; drive-by link posts get removed and can get the domain blacklisted. | Participate first; read each subreddit on the live site; use approved threads; ask mods when unsure. |
| **Peerlist suspension** | DMs asking for upvotes and SEO-agency launches are prohibited; company profiles are not allowed to launch. | Personal verified profile; no upvote asks; share on other platforms and invite feedback. |
| **Fake review / testimonial law** | FTC 16 CFR Part 465 bans fake or false testimonials and buying positive/negative reviews; fake demo quotes presented as real would breach trust and expose the product. | Label Fern & Field/Halcyon as fictional everywhere; publish only real, consented words; never edit meaning; no incentives tied to sentiment. |
| **Cookie claim** | Saying "no cookies anywhere" is false because dashboard auth uses session cookies. | Say "no cookies or trackers on public walls and embeds"; do not add pixels or third-party scripts there. |
| **Billing misrepresentation** | Payments are mocked; implying Pro or Agency can be purchased now is deceptive and creates support/refund risk. | State "public beta, Pro free while billing is unfinished, Agency waitlist only" in every listing; no fake urgency. |
| **Name and domain** | No trademark clearance for "Raveproof"; launch lives on a `workers.dev` subdomain, which looks less trustworthy to buyers. | Do a basic trademark/name search before buying assets; consider a custom domain when budget allows; don't over-brand before clearance. |
| **Cold outreach compliance** | US CAN-SPAM and EU/UK privacy/ePrivacy rules apply; deliverability can suffer if volume is too high or lists are scraped. | Small, relevant, personalized touches; truthful headers; sender address and opt-out; check local law; stop on request. |
| **Platform dependency and review backlog** | Featured placement is editorial; Uneed/Fazier reviews and queues can take weeks and thresholds can change. | Submit early; treat every directory as optional upside; keep building owned surfaces (embeds, content, email list if added later). |
| **Abuse and spam on forms** | Public forms can attract spam; moderation and rate limits exist, but launch traffic may test them. | Watch the inbox during launch week; keep honeypot/rate limiting on; never publish unmoderated content. |

## 12. Verification notes and sources

**Verification notes**

- All primary pages listed below were fetched on **23 December 2026** unless marked otherwise. Product Hunt main-site pages returned 403, so official Help Center articles were used.
- **Blocked/unverified:** Reddit per-subreddit rules returned 403 (sitewide rules fetched from redditinc.com); SaaSHub and AlternativeTo returned 403; ICO direct-marketing guidance returned 403; EUR-Lex returned an empty 202 response; MicroLaunch's free-submission path was not confirmed; BetaList prices appear only at checkout; Testimonial.to's pricing/customers pages returned 403 (homepage accessed via text proxy); G2/Capterra requirements were not checked.
- **Vendor claims, not audited:** Senja's 20,000 users, Testimonial.to's 50,000+ businesses, Famewall's 10,000+ businesses, Uneed's 77 DR / 200K monthly visitors / 34,000 newsletter subscribers, MicroLaunch's 1,800+ founders. Treat these as marketing claims.
- **No fabricated metrics** appear in this report. Targets and exit gates are planning goals, not results. Legal summaries are orientation, not legal advice.

**Sources fetched**

*Launch platforms and directories*
- Product Hunt Help Center — Launch Guide collection: https://help.producthunt.com/en/collections/19793093-launch-guide
- Product Hunt — 1. How Product Hunt works: https://help.producthunt.com/en/articles/17734306-1-how-product-hunt-works
- Product Hunt — 2. What kind of products get featured: https://help.producthunt.com/en/articles/17734341-2-what-kind-of-products-get-featured
- Product Hunt — 3. Set your goals and pick your launch date: https://help.producthunt.com/en/articles/17734355-3-set-your-goals-and-pick-your-launch-date
- Product Hunt — 5. How to promote your launch and what to avoid: https://help.producthunt.com/en/articles/17734384-5-how-to-promote-your-launch-and-what-to-avoid
- Product Hunt — 6. What to do during and after your launch: https://help.producthunt.com/en/articles/17734397-6-what-to-do-during-and-after-your-launch
- Product Hunt — 8. Launch FAQ and myths: https://help.producthunt.com/en/articles/17734646-8-launch-faq-and-myths
- Product Hunt — Featuring Guidelines: https://help.producthunt.com/en/articles/9883485-product-hunt-featuring-guidelines
- Product Hunt — Community Guidelines: https://help.producthunt.com/en/articles/3615694-community-guidelines
- Peerlist — Launchpad Rules and Guidelines: https://help.peerlist.io/individual/launchpad/guidelines-faqs
- Peerlist — Launchpad FAQ: https://help.peerlist.io/individual/launchpad/frequently-asked-questions-about-spotlight-by-peerlist
- Peerlist — How to launch: https://help.peerlist.io/individual/launchpad/how-to-launch-a-project-on-peerlist-launchpad
- Uneed — Pricing / launch queue: https://www.uneed.best/pricing
- Uneed — How it works: https://www.uneed.best/how-it-works
- Fazier — Submit: https://fazier.com/submit
- TinyLaunch — Pricing: https://www.tinylaunch.com/pricing
- TinyLaunch — Home: https://www.tinylaunch.com/
- Startup Stash — Get listed: https://startupstash.com/get-listed/
- BetaList — Help / FAQ: https://betalist.com/help
- BetaList — Submit: https://betalist.com/submit
- BetaList — Agent API: https://betalist.com/agent
- MicroLaunch — Premium: https://microlaunch.net/premium
- DevHunt — Home: https://devhunt.org/
- Hacker News — Show HN guidelines: https://news.ycombinator.com/showhn.html
- Hacker News — Guidelines: https://news.ycombinator.com/newsguidelines.html
- Hacker News — FAQ: https://news.ycombinator.com/newsfaq.html
- Reddit — Reddit Rules: https://redditinc.com/policies/reddit-rules
- Indie Hackers — About: https://www.indiehackers.com/about

*Growth examples*
- Tally — Year 1: How we bootstrapped Tally to 11k users and $5k MRR: https://blog.tally.so/year-1-how-we-bootstrapped-tally-to-11k-users-and-5k-mrr/
- Tally — How we grew Tally to $4M ARR, fully bootstrapped: https://blog.tally.so/how-we-grew-tally-to-4m-arr-fully-bootstrapped/
- Tally — Product Hunt launch checklist: https://blog.tally.so/product-hunt-launch/
- Plausible — How we built a $1M ARR open source SaaS: https://plausible.io/blog/open-source-saas
- Plausible — About: https://plausible.io/about
- Senja — About: https://senja.io/about
- Senja — Home: https://senja.io/
- Testimonial.to — Home: https://testimonial.to/
- Famewall — Home: https://famewall.io/
- Famewall — About: https://famewall.io/about/

*Legal / compliance orientation*
- FTC Rule on Use of Consumer Reviews and Testimonials, 16 CFR Part 465 (eCFR): https://www.ecfr.gov/current/title-16/part-465
- CAN-SPAM Act, 15 U.S.C. § 7704 (Cornell LII): https://www.law.cornell.edu/uscode/text/15/7704
- GDPR Article 6 — Lawfulness of processing: https://gdpr-info.eu/art-6-gdpr/
- Raveproof README (product facts, demo data, plans, limits): `C:\Users\azafi\projects\raveproof\README.md`
