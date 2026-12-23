---
title: "Audience & Search Demand Notes — Raveproof"
date: 2026-12-23
tags: [raveproof, research, audience, seo, aeo, personas]
status: "synthesis — partial primary research"
evidence_labels: "Verified = fetched primary page; Reported = cited in a primary source; Hypothesis = assumed, not measured."
---

# Audience & Search Demand Notes

**How this file was made (read the honesty note):** The dedicated audience/SEO research pass hit a free-usage limit before writing its report. This synthesis was compiled by the marketing lead from (a) the primary pages that *were* fetched and logged in `competitors.md`, `content-trends.md` and `launch-distribution.md`, and (b) Google Search Central's AI-optimization guide re-fetched on **23 Dec 2026**. **No keyword volumes, difficulty scores, SERP positions or Reddit quotes were collected.** Everything about specific keyword demand and persona language below is labelled **Hypothesis** until Search Console data, a keyword tool, or real interviews exist. Do not present hypotheses as data.

## 1. What we know about the buyer (verified / reported)

### 1.1 Reviews and social proof matter — with recency and faces
From BrightLocal's *Local Consumer Review Survey 2026* (published 21 Oct 2026, n=1,002 US adults via SurveyMonkey; figures as logged in `competitors.md`):
- **97%** read reviews; 41% "always" (up from 29%).
- **47%** won't use a business with fewer than 20 reviews; only 9% would use one with ≤5.
- **74%** only care about reviews from the last three months; **31%** only use businesses with 4.5+ stars; 92% care about stars.
- Trust drivers: consistent sentiment (56%), positive written experience (46%), posted within the last month (44%), high stars (42%), owner responded (37%), **photo or video attached (36%)**, named reviewer (35%).
- **82%** read AI-generated review summaries; AI tools for local recommendations jumped from **6% to 45%**.
- **97%** want businesses punished for fake reviews; **57%** want offenders banned, 46% removed from Google; Google blocked 240 million fake/policy-breaking reviews in 2024 (as cited by BrightLocal).
- **78%** were asked to leave feedback; **65%** wrote one after being asked; **94%** are open to writing; **11%** were offered an incentive for a positive review; 59% were offered a reward (down from 64%).

**What this means for Raveproof (Inferred):**
- Ask for testimonials as a normal step — most people are willing when asked (65% wrote after being asked). The problem is usually the blank-page ask, not willingness.
- Recency and specifics matter: dated testimonials, fresh collections, optional video links. (Raveproof does not currently display dates on public walls — a product recommendation to log, not a claim to make.)
- Fake-review sentiment supports an approval-first, human-written stance. Never claim "FTC compliant" — only describe practices.

### 1.2 Regulation and platform rules (verified)
- **FTC final rule, 16 CFR Part 465** (announced 14 Aug 2024; 89 FR 68077, 22 Aug 2024): bans fake or AI-generated reviews/testimonials, sentiment-conditioned incentives, undisclosed insider reviews, misrepresentation of company-controlled review sites, review suppression via groundless threats/intimidation, and fake social-media indicators. Civil penalties for knowing violations. (Raw details in `competitors.md` §5.1.)
- **Google Maps policy** bans incentives and selectively soliciting positive reviews; genuine, unincentivized requests are fine.
- **Google Search Central, "Optimizing your website for generative AI features on Google Search"** (fetched 23 Dec 2026): SEO best practices still apply; "AEO"/"GEO" work is SEO; focus on unique, non-commodity content, accuracy/freshness, clear structure, good page experience, images/video. Myths: you **don't** need `llms.txt` or special AI markup for Google Search; chunking isn't required; rewriting for AI systems isn't needed; inauthentic mentions don't help; structured data isn't required for generative AI (still useful for rich results). Measure with Search Console's generative AI performance report + Insights.

**What this means for Raveproof (Inferred):** skip the "AI SEO hack" content; ship original, first-hand artifacts (live fictional demo walls, real templates, real engineering notes), keep facts current, and build clean crawlable pages.

### 1.3 The category's marketing noise (verified in `competitors.md`)
- Direct rivals lead with volume claims ("20,000+ customers" Senja; "50,000+ businesses" Testimonial.to; "10,000+" Famewall; "400,000+ brands" EmbedSocial — vendor claims, not audited) and comparison/use-case SEO at scale.
- Reviews.io's Shopify listing (4.7★ / 780 ratings, 44 one-star) surfaces price-increase, stale-pricing and cancellation-friction complaints (the only verified complaint corpus; treat other complaint themes as hypotheses).
- Rivals are adding AI suites, NPS, brand monitors, MCP. Simplicity is uncrowded.

## 2. Jobs-to-be-done and search intent (Hypothesis — validate)

Buyers search for the **job**, not the category. Candidate clusters with example queries (all **hypotheses**, no volume data):

| Cluster | Example queries (hypothesised) | Intent | Who | Our asset | Confidence |
| --- | --- | --- | --- | --- | --- |
| Ask Better | "testimonial questions", "questions to ask for a testimonial", "what to ask clients for a review", "how to ask for a testimonial", "testimonial examples", "how to write a testimonial" | Informational | Coaches, local, agencies | Questions generator tool + guide, ask-scripts guide, anatomy guide | High intent-fit; volume unknown |
| Request scripts | "testimonial request email template", "message to ask for a review", "how to ask for a Google review" (adjacent) | Informational/templates | Local, coaches | Swipe file / templates | High |
| Consent & moderation | "testimonial consent form", "can I edit a testimonial", "how to get permission to use a testimonial" | Informational | All, agencies | Consent checklist guide | Medium |
| Embed & build | "how to embed testimonials in website", "wall of love widget", "testimonial widget for framer/webflow/wordpress" | Informational → transactional | Dev, Raka, Sari | Embed guide, builder-specific how-tos (after hands-on verification) | Medium–high |
| Design | "testimonial wall design", "wall of love examples", "testimonial page examples" | Informational | Maya, Sari, designers | Design guide, demo gallery, carousels | Medium |
| Agency workflow | "how to collect testimonials for clients", "white label testimonial software", "add testimonials to client website" | Commercial | Raka | Agency proof kit; waitlist CTA | Medium |
| Privacy / measurement | "cookieless analytics", "testimonial widget no cookies", "GDPR friendly testimonial widget" | Informational/commercial | Dev | Cookieless analytics guide, embed docs, Show HN | Medium; small but high-fit |
| Comparisons | "best testimonial software", "senja alternatives", "free testimonial tool", "testimonial tool vs google forms" | Commercial | All | Status-quo comparisons first; dated competitor comparisons later | Medium; competitive |
| Local | "customer reviews for my website", "how to get more reviews for my business", "small business testimonials" | Informational | Sari | Local proof guide | Medium |

**Product-led queries we can uniquely own (Hypothesis, strongly aligned to what exists):** "testimonial questions generator", "wall of love examples", "testimonial embed shadow dom", "cookieless testimonial analytics", "testimonial tool public beta free", "Raveproof".

## 3. Persona language bank (Hypothesis — replace with real interview quotes)

These are **constructed illustrations**, not quotes from real users. Use them only to spark copy; never present them as customer research.

| Persona | Words they likely use | Words that turn them off | Questions they likely ask |
| --- | --- | --- | --- |
| Maya (coach / course creator) | "social proof", "my sales page", "students' results", "testimonial examples", "highlight", "batching content" | "enterprise", "reputation management", "review syndication", "API" | "What do I ask my students?" / "Will it look good on my site?" / "Can I edit a typo?" / "Is it free?" |
| Raka (agency / web designer) | "client site", "deliverable", "design system", "widget", "white-label", "Framer/Webflow", "hand-off" | "just use a Google Doc", "one size fits all", "crypto", "growth hacking" | "Can I remove your branding?" / "Will it fight my styles?" / "Can I export the reviews if the client leaves?" / "How many client walls?" |
| Dev (indie SaaS founder) | "landing page", "social proof", "launch", "bundle size", "cookies", "consent", "self-host", "on Cloudflare" | "no-code everything", "marketing fluff", "fake urgency", "AI reviewer" | "What does the widget weigh?" / "Does it set cookies?" / "Is the code solid?" / "What's the catch with free?" |
| Sari (local studio / clinic) | "my customers", "WhatsApp", "Google reviews", "my website guy", "Instagram", "booking" | "traction", "funnel", "SaaS", "seamless", "robust" | "How do customers leave a review?" / "Can I approve first?" / "Do I need to install anything?" / "How much?" |

## 4. Voice-of-customer signals to listen for (from real channels only)

Places to collect verbatim language once we start (log in `marketing/data/signals.md`, with source URL, no PII):
- Indie Hackers / r/SaaS / r/smallbusiness / r/Entrepreneur threads about collecting reviews/testimonials (read each subreddit's rules; no scraping behind blocks).
- LinkedIn posts by coaches/agencies celebrating client results or complaining about screenshot reviews.
- X posts about launching and "social proof".
- Email replies and onboarding questions from real demo users.
- Review-site complaints about competitors (currently blocked; use only what is publicly accessible and verified).

**Rules:** short exact quotes only, link to source, no username/PII without consent, no invented paraphrase quoted as verbatim. Summaries = "Reported (our observation)".

## 5. SERP reality (not verified)

- No live SERP scraping was performed. `content-trends.md` verified competitor content hubs by fetching their sites (Senja blog + tools, Testimonial.to resources, Tally, Cal.com, Dub, Resend, PostHog, Plausible, Linear, Vercel, Ahrefs, Zapier) and observes that the category leaders already rank with broad guides, free tools and comparisons.
- **Implication (Inferred):** head terms ("testimonial software", "best testimonial tool") are likely dominated by established domains; Raveproof's realistic ground is long-tail job queries + product-led assets + a free tool + honest demo. Validate in Search Console after the first pages are indexed.

## 6. Open gaps and next steps
1. Verify demand: Search Console once marketing pages have a stable host/domain; or a free keyword tool API; record real volumes/dates when available.
2. Run 5–10 real interviews using `context/personas.md` §8; capture consented quotes into this file or `research/interviews/`.
3. Re-test the question cluster: does the tool get traffic from "testimonial questions" or from social/bookmarks? (UTM + Search Console.)
4. Decide the hosting/domain strategy for SEO content (currently marketing content is in-repo + a tool served from the app's `workers.dev`).
5. Refresh the BrightLocal/FTC figures before any content publishes them (re-fetch and confirm exact wording; date it).
