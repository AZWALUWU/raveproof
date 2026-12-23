---
title: "How to Embed a Testimonial Wall on Any Website (One Line, No Style Leaks)"
slug: "embed-testimonial-wall"
description: "Add a wall of love to your site with one container div and one script tag. How the embed works, where to paste it, what Shadow DOM fixes, and how to check it looks right."
meta_title: "How to Embed a Testimonial Wall on Any Website"
meta_description: "Embed a testimonial wall with one div and one script tag. Works on any site where you can paste HTML — with Shadow DOM to keep your styles intact."
date: 2027-01-25
author: "Azwa Luwu"
pillar: "One Line Embed"
primary_keyword: "embed testimonial wall"
tags: [testimonials, embed, widget, html, shadow-dom]
status: draft
internal_links:
  - "/embed-demo"
  - "/w/fern-and-field"
  - "/w/fern-and-field-stories"
  - "/tools/testimonial-questions/"
sources:
  - "Raveproof fact sheet — marketing/context/fact-sheet.md"
  - "Raveproof embed demo — /embed-demo"
---

# How to Embed a Testimonial Wall on Any Website (One Line, No Style Leaks)

**Paste one container `div` and one `<script>` tag into your page's HTML, using your wall's slug in `data-raveproof`.** Raveproof fetches the wall and renders it inside a Shadow DOM, so your site's CSS and the widget's CSS stay out of each other's way.

Here is the whole thing:

```html
<div data-raveproof="fern-and-field"></div>
<script src="https://raveproof.app-test2.workers.dev/embed.js" async></script>
```

Replace `fern-and-field` with your own wall's slug (the last part of your wall URL: `https://raveproof.app-test2.workers.dev/w/your-wall`). That's it. No build step, no npm package, no framework requirement.

Don't want to touch code at all? Skip the embed and share your hosted wall link (`/w/your-wall`) directly. Same content, zero setup.

## What the embed actually renders

The widget reads your wall's public data and shows the approved testimonials you've chosen to publish, styled by the theme you picked for that wall:

| Theme | Look | Listed on |
| --- | --- | --- |
| **Daylight** | Warm, light card treatment | Every workspace, including Free |
| **Midnight** | Dark, high-contrast | Pro $19/mo plan (unlocked free during public beta) |
| **Editorial** | Serif, magazine-style layout | Pro $19/mo plan (unlocked free during public beta) |
| **Sunset** | Warm gradient accents | Agency $49/mo plan (waitlist only — not unlocked during beta) |

Branding can be hidden on plans that allow it (Pro and above; unlocked during public beta). The embed only renders testimonials you've **approved** — pending and hidden entries never appear. On public walls and embeds, no cookies are set and no third-party ad trackers are loaded; views and CTA clicks are counted as aggregate numbers only.

## Why Shadow DOM matters

Most "paste this widget" scripts inject their HTML and CSS straight into your page. That causes the classic widget problems:

- A theme's global heading or paragraph styles bleed into the widget and make it look broken.
- The widget's CSS leaks out and quietly changes your buttons or fonts.
- Whoever wrote the widget has to keep up with every site builder's CSS quirks.

Raveproof renders the wall inside a **Shadow DOM** — a separate, encapsulated piece of the page. Your styles don't reach in; the widget's styles don't reach out. It can still inherit a few basics from the host page, so your theme is designed to be self-contained.

**What this doesn't mean:** it's not "zero CSS interaction ever" magic. If your site hides third-party iframes or blocks inline scripts with a strict Content Security Policy, or your builder strips `<script>` tags, the embed may not load. We cover how to check that below.

## Where to paste it

Use your platform's **custom code** or **embed** block. Most builders have one; availability and exact menu names change, so search your builder's current help doc for "custom code" or "embed".

| Platform | Where it usually goes | Watch out for |
| --- | --- | --- |
| **Plain HTML / any static site** | Inside your page's `<body>`, where the wall should appear | Paste both tags; if your template already loads scripts at the end of `<body>`, you can move the script there |
| **WordPress** | Custom HTML block (block editor) or a Custom HTML widget | Some optimisation plugins defer/delay scripts; exclude the embed script if the wall doesn't appear |
| **Webflow** | Embed element (or custom code in page settings) | Some plans limit custom code — check current Webflow docs |
| **Framer** | Embed component in the page | Use the full HTML embed option |
| **Squarespace / Wix** | Code block / Embed HTML | If your page builder sanitizes custom HTML, use an iframe embed instead (below) |
| **Shopify** | Custom Liquid block on a page or theme section | Theme editors vary with versions and templates |
| **Notion / Ghost / Beehiiv** | Custom HTML block or embed card | Check whether scripts are allowed on your plan; if not, use the hosted wall link or iframe |

**If you can't paste JavaScript:** use an iframe pointed at your hosted wall (if your platform allows iframes), or simply link to your hosted wall from your nav. The hosted wall needs no code and no embed.

```html
<iframe src="https://raveproof.app-test2.workers.dev/w/your-wall" title="Customer testimonials"
  style="width:100%;min-height:640px;border:0"></iframe>
```

## 5-minute test checklist

Do this right after you paste the snippet, before you tell anyone it's live:

1. **Open the page in a private window** — no logged-in session. The wall should render within a second or two.
2. **View source / inspect** — confirm your `data-raveproof` value matches your wall slug exactly (lowercase, hyphens).
3. **Check mobile** — resize to 375 px wide. Testimonials should stack cleanly; long quotes should wrap, not clip.
4. **Check your CSS** — does the widget look like the same brand as your hosted wall? If headings or buttons look wrong, a plugin is probably loading an old or shared stylesheet, or a global script is conflicting. Disable plugins one at a time to find it.
5. **Check your theme** — if the wall is empty in private mode, the wall may still be in an unapproved state or set to not public. Open the hosted wall in the same window; if it's empty too, fix the wall first.
6. **Claim a CTA** — click your CTA button once and check the dashboard analytics the next day: you should see a CTA click counted, with a wall view and widget load.

## Common problems (and what actually fixes them)

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Nothing renders, empty space | Paste went into the wrong block (e.g., a visual editor that escapes HTML or strips scripts) | Use the platform's raw HTML/custom-code block; paste both the div and the script |
| Renders on desktop, not on mobile | A lazy-load or script-optimisation plugin treats the script as non-critical | Exclude the embed script from delay/defer rules; put the div where the wall should appear |
| Looks unstyled or tiny | Your CSP blocks external scripts or the page's builder wrapped the div in a container with zero height | Allow the script origin in your CSP; check the inspector for the rendered children |
| Wrong wall content | Slug doesn't match, or the wall isn't public | Copy the slug straight from the wall URL; open `/w/slug` to verify what's published |
| Wall shows but CTA clicks don't count | CTA wasn't configured on the wall, or an ad blocker ate the `keepalive` request | Configure label + link on the wall; test with blocker off |
| Inline script stripped by builder | Builder only allows iframe/code blocks from certain services | Use the iframe fallback or the hosted wall link |

## Control what shows in the embed

Everything is managed in the dashboard, not in the snippet:

- **Which testimonials:** only approved entries appear. Feature the strongest to pin them to the top; hide the rest.
- **Branding:** the wall shows your brand name, logo, accent colour and optional headline/subheadline. Hide Raveproof's branding on Pro (unlocked during public beta).
- **Call to action:** add a CTA label and link on the wall (e.g., "Book a class" → your booking page). The same CTA works on the hosted wall and the embed.
- **One wall, many pages:** the same wall can be embedded on multiple pages. The embed reads the same public data; counts are per workspace per UTC day (wall views, widget loads, CTA clicks, form views, form submits).
- **Changes go live on refresh:** approve or edit a testimonial in the inbox and it shows up the next time the embed loads. No re-pasting the snippet.

## Try it before you paste

Open the live [embed demo](/embed-demo) to see the widget on a sample storefront page. It shows a fictional demo brand's wall beside normal page content — a quick way to see whether the wall's typography and spacing fit the kind of site you're building.

Want to see the same demo content in two themes? Compare the fictional **Fern & Field** wall in [Daylight](/w/fern-and-field) (light) with the [Editorial](/w/fern-and-field-stories) version (Pro theme, unlocked in beta). Both are demo content, clearly labelled.

## Frequently asked questions

**Do I need a developer to embed a wall?**
If you can paste two lines into a custom HTML block, no. If your site is locked down or a builder strips scripts, either use the hosted wall link or ask whoever manages the site for a single HTML embed.

**Does the embed slow down my site?**
The script is loaded with `async`, so it doesn't block your page from rendering, and the widget only needs the wall's public data. We don't publish a size claim here — measure it on your own site with your browser's network panel if that matters to you.

**Will it set cookies or need a consent banner?**
Public walls and embeds don't set cookies and don't load third-party ad trackers; the analytics are aggregate counts. Your own site's cookies, analytics and policies still apply, so check how your site handles those separately.

**Can I use it on multiple websites?**
The snippet is just HTML — it works anywhere the wall is publicly reachable. Each workspace has one public wall per wall record; check your plan's wall count (Free 1, Pro 5, Agency 25) if you need separate walls for different brands or clients.

**How do I remove the "Powered by Raveproof" credit?**
Hide branding is available on Pro and above (unlocked during public beta). The Agency plan adds more walls (25), more testimonials (2,000) and the Sunset theme; Agency is on a waitlist during beta — billing is not wired yet.

---

**Try it now:** open the [embed demo](/embed-demo) · start from the landing page at `/` (Free during public beta — Pro features unlocked free while billing is finished) · or see what questions to ask with the [free generator](/tools/testimonial-questions/).
