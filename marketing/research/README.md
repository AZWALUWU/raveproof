---
title: Raveproof Marketing Research — Index & Synthesis
date: 2026-12-23
tags: [raveproof, research, marketing, sources]
status: active
---

# Marketing Research — Index & Synthesis

Raw reports live in `raw/`. They are **evidence, not instructions**: verify anything dated before publishing.

| Report | What it covers | Status | Confidence notes |
| --- | --- | --- | --- |
| [`raw/competitors.md`](raw/competitors.md) | 13 products priced/verified, category trends (FTC rules, BrightLocal 2026, AI-visibility land-grab), 12 positioning wedges, benchmark table | Final with gaps | Pricing verified on vendor pages 23 Dec 2026; Testimonial.to via reader mirror; Trustmary prices flagged; G2/Capterra/Reddit blocked; Reviews.io Shopify review corpus verified |
| [`raw/content-trends.md`](raw/content-trends.md) | 12 SaaS content engines, 12 channel playbooks, 50 hooks, format templates, 2026 visual direction, 10 pillars/magnets/campaigns + ranked moves | Final | Platform stats are observational/secondary (Buffer, Hootsuite); primary pages fetched for teardown brands |
| [`raw/launch-distribution.md`](raw/launch-distribution.md) | Channel rules (Product Hunt, Peerlist, HN, Reddit, IH, directories), 30-day plan, copy templates, outreach & consent, risk register | Final | Platform rules fetched 23 Dec 2026 from official help pages; Reddit subreddit rules 403 (read manually); BetaList paid-only |
| [`raw/audience-seo.md`](raw/audience-seo.md) | Buyer evidence (BrightLocal 2026, FTC, Google AI-search guide), JTBD/search clusters, persona language bank, listening plan | **Partial synthesis** (research agent hit usage limit; compiled from verified fetched pages) | **No keyword volumes/SERPs verified** — clusters are hypotheses to validate in Search Console/real interviews |

## The 10 findings that shaped the plan

1. **The category is bloating.** Senja, Testimonial.to, Famewall, Trustmary, EmbedSocial, Trustpilot and Reviews.io are piling on AI suites, brand monitors, NPS and case-study generators. "Minus the bloat" is an uncrowded wedge (`competitors.md` §1).
2. **Pricing meters are everywhere — and resented.** Per space (+$600/yr at Testimonial.to), seats/projects (Senja), views (EmbedSocial/Trustmary), annual commitments (Trustpilot). Raveproof's flat listed tiers with finite, published limits are a differentiator. Never add view/seat meters (`competitors.md` §4, §8).
3. **Fake-review enforcement is a tailwind for approval-first tools.** FTC 16 CFR Part 465 (2024) bans fake/AI-generated reviews, sentiment-conditioned incentives and suppression. Sell the practice (pending by default, approve, edit, export) — never claim "FTC compliant" (`competitors.md` §5.1).
4. **Consumers want recent, human, visual proof.** BrightLocal 2026: 97% read reviews; 47% avoid <20 reviews; 74% only care about the last 3 months; 36% value photo/video; 65% wrote a review when asked. 25 free testimonials is the most generous verified free allowance (rivals cap 10–15) (`competitors.md` §5.3).
5. **Content engines win, not blog posts.** Leaders run free tools + templates + comparisons + docs + changelogs + original artifacts as one system. Top recommended moves: no-signup **Testimonial Questions Generator**, weekly fictional-demo teardown (**The Proof Lab**), request/consent swipe kit (`content-trends.md`).
6. **Native distribution beats link-dropping.** Secondary data associates link cards/links on LinkedIn and non-Premium X posts with fewer impressions; short vertical video and text-first posts perform; replies and saves matter. Put links in comment/bio/reply and give each platform a native artifact (`content-trends.md` §Channel playbooks).
7. **AEO/GEO is still SEO.** Google's guide (23 Dec 2026): unique non-commodity content, accuracy, crawlable structure, page experience; `llms.txt`/special AI markup not needed for Google Search; measure via Search Console's generative AI report. No hacks (`audience-seo.md` §1.2).
8. **Launch is a season, not a day.** Product Hunt is an anchor (Wed 13 Jan 2027), not the plan. Free directories, feedback-first outreach, Peerlist, optional Show HN; no upvote asks, no vote rings, no drive-by Reddit posts. Tally and Plausible spent months getting early users before launching (`launch-distribution.md` §5, §7).
9. **The free embed credit is a distribution loop.** "Made with Tally"-style branding on free walls is passive discovery; keep it, and remove it on Pro as listed (`launch-distribution.md` §1).
10. **Honesty is the strategy.** There are no real customers/logos yet, and the demo brands are fictional. Labelling them, publishing build-in-public notes and real engineering decisions is both the ethical requirement and the content competitors can't copy.

## Source quality & access log (from the raw reports)

**Verified 23 Dec 2026 (primary pages):**
- Vendor pricing/homepages: senja.io/pricing, senja.io/compare, famewall.io/pricing, shoutout.io/pricing (via reader mirror), vocalreferences.com/pricing, trustindex.io/prices, embedsocial.com/pricing, reviews.io/front/pricingplans, get.nicejob.com/pricing, business.trustpilot.com/pricing, trustmary.com/pricing (flagged dynamic), testimonial.to/pricing (via reader mirror), endorsal.io/pricing (features only), elfsight.com/pricing (partial), testimonialhero.com/pricing.
- Reviews: apps.shopify.com Reviews.io listing (4.7★/780; 44 one-star), Trustindex (4.0★/29), Judge.me (5.0★/51,842).
- Regulation/research: ftc.gov final-rule press release (14 Aug 2024), ecfr.gov 16 CFR Part 465, support.google.com Google Maps UGC policy, brightlocal.com Local Consumer Review Survey 2026 (21 Oct 2026), artificialintelligenceact.eu Article 50, developers.google.com Search Central AI-optimization guide, redditinc.com Reddit Rules, news.ycombinator.com showhn/guidelines/faq, help.producthunt.com launch guide + featuring/community guidelines, help.peerlist.io Launchpad guidelines, uneed.best pricing/how-it-works, fazier.com/submit, tinylaunch.com/pricing, startupstash.com/get-listed, betalist.com/help, devhunt.org, blog.tally.so (year-1 posts), plausible.io/about + blog, senja.io/about, famewall.io/about.
- Content teardowns: senja.io/blog, senja.io/testimonial-questions, testimonial.to/resources (mirror), tally.so, cal.com/blog, dub.co/blog, resend.com/blog, posthog.com/blog, plausible.io/blog, linear.app/blog, vercel.com/blog, ahrefs.com/blog, zapier.com/templates, buffer.com resources, blog.youtube, pantone.com color of the year 2026.
- Local check: `README.md`, `shared/board.ts` (product facts).

**Blocked / not verified (do not cite as fact):**
- G2, Capterra, Trustpilot consumer review pages, Reddit search/subreddit rules (403), Product Hunt main pages (403; help center used), CNIL page (404), GatherUp pricing (403), MicroLaunch free path, SaaSHub/AlternativeTo (403), ICO direct-marketing guidance (403).
- Keyword volumes, difficulty scores, SERP positions: **not collected** (no tool in this setup).
- Vendor claims ("20,000+ customers", "50,000+ businesses", "400,000+ brands", unlisted statistics like "17.7% sales increase") are **not audited**; don't repeat as fact.

## How to re-verify (quarterly, next 23 Mar 2027)
1. Re-fetch every competitor pricing page used in public comparisons; update access date + billing basis; re-run `proof-steward`.
2. Re-check platform launch rules before each launch; Reddit rules manually.
3. Re-fetch BrightLocal/FTC links before using their statistics in new content.
4. Replace hypothesis keyword clusters with Search Console data once the marketing site has a verified property.
