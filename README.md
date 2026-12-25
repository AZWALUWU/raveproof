# Raveproof

**Testimonials that sell, minus the bloat.**

Raveproof collects customer testimonials with a shareable form, curates them in one calm inbox, and turns them into a wall of love you can host or embed anywhere with one script tag. No fake reviews, no cookie banner, no bloated review-management suite.

- **Live:** <https://raveproof.app-test2.workers.dev>
- **Live wall demo:** <https://raveproof.app-test2.workers.dev/w/fern-and-field> (light) · <https://raveproof.app-test2.workers.dev/w/fern-and-field-stories> (editorial)
- **Collection form demo:** <https://raveproof.app-test2.workers.dev/c/fern-and-field-story>
- **Embed demo:** <https://raveproof.app-test2.workers.dev/embed-demo>
- **Try the dashboard:** click **Try live demo** on the landing page — creates a temporary "Halcyon Studio (Demo)" workspace that expires after 48 hours.
- **Free tool:** <https://raveproof.app-test2.workers.dev/tools/testimonial-questions/> — Testimonial Questions Generator (no signup, runs in the browser, nothing stored).

> Public beta: every workspace gets **Pro features unlocked for free** while billing is finished. No card is collected. Pricing and an Agency waitlist are in the app; payment processing is not wired yet.

---

## Screenshots

| Landing | Collection form |
| --- | --- |
| ![Landing page](src/docs/screenshots/landing.png) | ![Testimonial form](src/docs/screenshots/form.png) |

| Dashboard inbox | Dashboard analytics |
| --- | --- |
| ![Inbox](src/docs/screenshots/dashboard-inbox.png) | ![Analytics](src/docs/screenshots/dashboard-analytics.png) |

| Public wall — light | Public wall — editorial |
| --- | --- |
| ![Light wall](src/docs/screenshots/wall-fern-and-field.png) | ![Editorial wall](src/docs/screenshots/wall-editorial.png) |

| Embedded widget on a demo storefront | Dashboard upgrade / plans |
| --- | --- |
| ![Embed demo](src/docs/screenshots/embed-demo.png) | ![Plans](src/docs/screenshots/dashboard-upgrade.png) |

More captures are in [`src/docs/screenshots/`](src/docs/screenshots/).

## What it does

- **Collect** — One link per form (`/c/:slug`). Customers rate 1–5 stars, write a note, add name/role/company, and optionally attach a YouTube or Vimeo link (Pro). No account needed. Thank-you message is configurable, with a honeypot and per-IP rate limiting.
- **Curate** — Every submission arrives as `pending`. Approve, hide, feature (pins to the top), edit for typos/private details, or delete. Nothing is published without you. Tags are normalized (lowercase, deduped, max 6).
- **Design** — Hosted wall pages (`/w/:slug`) with brand name, logo, accent colour, headline/subheadline, CTA button, featured testimonials and video buttons. Four hand-tuned themes: **Daylight** (Free), **Midnight** and **Editorial** (Pro), **Sunset** (Agency).
- **Embed** — One line: `<div data-raveproof="your-wall"></div><script src="https://raveproof.app-test2.workers.dev/embed.js" async></script>`. The widget renders inside a **Shadow DOM** so host-page styles don't leak in or out, and skips its own branding on plans that allow it.
- **Measure** — Cookieless aggregate counters per workspace per UTC day: wall views, widget loads, CTA clicks, form views, form submits, and form conversion. No cookies or third-party trackers on public walls or embeds.
- **Account & data** — Email/password auth (PBKDF2-SHA256, 100,000 iterations — the Workers production cap — with per-user salt), HttpOnly `SameSite=Lax` session cookies, same-origin guard on cookie-authenticated mutations, CSV + JSON export, password change, and full workspace deletion.

### Plans

| | Free | Pro | Agency |
| --- | --- | --- | --- |
| Price | $0 | $19 / mo | $49 / mo |
| Walls / forms | 1 / 1 | 5 / 5 | 25 / 25 |
| Testimonials | 25 | 250 | 2,000 |
| Themes | Daylight | Daylight, Midnight, Editorial | All four, incl. Sunset |
| Video links, remove branding, exports | — | yes | yes |

**During public beta** (`BETA_MODE = true` in `src/shared/board.ts`), `effectivePlan()` unlocks Pro-level limits and features for Free and Pro workspaces; Agency stays gated and collects waitlist leads instead. Flip `BETA_MODE` off to enforce the table above.

## Stack

- **React 19** SPA + **Vite 8** + **Tailwind CSS v4**
- **Hono** API on **Cloudflare Workers**
- **Cloudflare D1** (SQLite) for workspaces, testimonials, forms, walls, analytics and rate limits
- **zod 4** request validation, shared TypeScript logic in `src/shared/board.ts`
- **TypeScript 7**, **Wrangler 4**
- Static assets served by the same Worker; `run_worker_first` only for `/api/*` and `/w/*`

No KV, R2, Queues, Durable Objects, servers or third-party paid APIs. One Worker, one D1 database, $0 infrastructure on Cloudflare's free plan.

## Structure

```
index.html, vite.config.ts, wrangler.jsonc, tsconfig*.json, package.json

src/
  client/                       React SPA
    main.tsx, App.tsx, index.css
    api/client.ts               API fetch wrapper
    lib/nav.ts                  URL/navigation helpers
    components/                 icons.tsx, ui.tsx, WallView.tsx
    pages/                      Landing, Auth, Dashboard, EmbedDemo, Legal, PublicForm, PublicWall
    dashboard/                  Inbox, Forms, Walls, Analytics, Settings, Upgrade tabs + shared
  worker/index.ts               Hono API, auth, public routes, /w/:slug meta-tag injection
  shared/board.ts               Plans, limits, slugs, tags, URL normalization, CSV, analytics math
  public/                       Static assets copied by Vite:
    embed.js                    Vanilla-JS embed widget (Shadow DOM)
    favicon.svg, robots.txt, sitemap.xml
    blog/                       Published SEO blog pages (from Content Studio)
    tools/testimonial-questions/  Free Testimonial Questions Generator
  db/migrations/0001_init.sql   D1 schema
  db/seed/showcase.sql          Fictional demo workspace ("Fern & Field" + "Halcyon Studio")
  tests/                        Node unit tests + end-to-end integration tests against wrangler dev
  scripts/prod-smoke.mjs        Read/write smoke suite for the deployed Worker
  docs/DESIGN.md                Product design system
  docs/screenshots/             Selected screenshots

videos/studio/                  Content Studio (manual-only): deep research, 4 SEO blogs/day queued
                                4h apart, 8 videos/day, post queue, autofix, live progress
                                watch/dashboard, single-instance lock + resume, admin-gated
                                manual start, notifications
videos/tools/render-dom.mjs     Headless-Chromium page-to-MP4 renderer used by the studio
videos/fonts/                   Fraunces + Inter fonts used by the studio templates
```

## API overview

| Method & path | Auth | Purpose |
| --- | --- | --- |
| `GET /api/health` | — | Health check |
| `POST /api/auth/register` / `login` / `logout` / `demo` | — | Account, session and demo-workspace flows |
| `GET /api/auth/me` | cookie | Current user |
| `GET /api/app` | cookie | Workspace, walls, forms, testimonials, analytics, plan limits |
| `PUT /api/workspace`, `POST /api/workspace/password`, `DELETE /api/workspace`, `GET /api/workspace/export` | cookie | Settings, password, deletion, CSV/JSON export |
| `POST /api/leads` | cookie | Waitlist lead (Agency / Pro) |
| `POST/PUT/PATCH/DELETE /api/testimonials[...]` | cookie | Add/edit, moderate (`approve`/`hide`/`feature`), delete |
| `POST/PUT/DELETE /api/walls[...]`, `/api/forms[...]` | cookie | Wall and form management |
| `GET /api/public/walls/:slug` | — | Public wall data + brand + testimonials (no moderation fields) |
| `GET /api/public/walls/:slug/embed` | — | Embed payload: branding, theme, testimonials |
| `POST /api/public/walls/:slug/click` | — | CTA click counter |
| `GET /api/public/forms/:slug` | — | Public form fields/branding |
| `POST /api/public/forms/:slug/submit` | — | Submit a testimonial (pending) |
| `GET /w/:slug` | — | Hosted wall page with rewritten `<title>`, description and OG tags |

## Run locally

Requires Node 22+.

```bash
npm install
npm run db:migrate:local     # create local D1 tables (src/db/migrations)
npm run db:seed:local        # seed fictional showcase workspace (src/db/seed/showcase.sql)
npm run dev:worker           # API on http://127.0.0.1:8787
npm run dev                  # Vite SPA on http://localhost:5173 (proxies /api)
```

Production build and deploy:

```bash
npm run build
npx wrangler d1 migrations apply raveproof-db --remote
npx wrangler deploy
```

### Tests

```bash
npm test   # 21 unit tests + 155 integration checks (spawns wrangler dev on a temp D1)
node src/scripts/prod-smoke.mjs https://raveproof.app-test2.workers.dev
# optional: SMOKE_DNS_IP=172.67.177.217 if your ISP resolves *.workers.dev to a block page
```

The integration suite applies migrations to a throwaway D1 database, seeds the showcase data, starts `wrangler dev` on a random port, and exercises registration/login/session cookies, cross-origin blocking, plan limits, wall/form CRUD, moderation, public routes, OG rewriting, analytics, export, account deletion and rate limits. The production smoke script runs 63 read/write checks against the deployed Worker; it leaves the showcase data intact but adds a waitlist lead and rate-limit rows, so wipe those (or re-seed) after a production run.

## Demo content

Everything in the seeded showcase is **fictional and clearly labelled**:

- **Fern & Field** — a fictional ceramics studio in Yogyakarta, used for the two public showcase walls (`fern-and-field`, `fern-and-field-stories`) and the collection form `fern-and-field-story`. All 11 testimonials are written demo content, not real customers.
- **Halcyon Studio (Demo)** — a temporary workspace created by "Try live demo" with 16 sample testimonials and a 48-hour expiry; expired demo workspaces are cleaned up lazily on the next demo request.

Raveproof is meant for genuine customer feedback only; submissions are moderated before publishing, and editing exists for fixing typos or removing private details.

## Content Studio

The content pipeline lives in [`videos/studio/`](videos/studio/README.md). It is manual-only (no Task Scheduler, no startup item): the admin runs `cli run` / `cli tick` or uses the local dashboard with an admin key. It produces 4 SEO blog posts per day (queued and published one at a time, at least 4 hours apart), 8 vertical videos per day across 2 accounts, and queues YouTube Shorts, TikTok and Instagram Reels posts (dry-run by default).

It carries its own product-facts, brand guardrails (claims scanner + palette), social hook bank and topic bank in `videos/studio/data/`, so it runs independently of the app.

## Free tool

**Testimonial Questions Generator:** [`/tools/testimonial-questions/`](src/public/tools/testimonial-questions/index.html). Pick who you're asking, what just happened and the format; get a copy-ready ask message, a 3-question short version and the full question set. Runs entirely in the browser — no signup, no email gate, no network calls, nothing stored.

![Questions generator](src/docs/screenshots/tool-testimonial-questions-result.png)

## Roadmap

- Wire payments (Stripe or similar) for Pro $19 / Agency $49 and turn off `BETA_MODE`
- Direct video upload / in-browser recording (today video testimonials are YouTube/Vimeo links and require Pro)
- Custom domains for hosted walls
- Team seats and client hand-off for agencies
- Rich link previews and `sitemap` for hosted walls

## Notes & limits

- Public walls and embeds use aggregate counters only; there are no per-visitor identifiers, cookies or fingerprinting.
- Wall views, widget loads and form views are counted server-side when those public endpoints load; CTA clicks are reported by a `keepalive` POST from the wall/embed. Public endpoints are rate-limited per hashed IP.
- Mocked billing only: the pricing cards, plan limits and waitlist are real; no charge is possible.
- Video links are restricted to YouTube and Vimeo hosts; other URLs are rejected.
- The `og:url` shown for hosted walls is derived from the request URL, so behind a custom domain it will reflect that host.
- Product names, brands and testimonials in the demo are fictional. No trademark clearance has been done for the name "Raveproof".

## License

No license file yet — all rights reserved by the author.
