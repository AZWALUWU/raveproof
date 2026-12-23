# Raveproof

**Testimonials that sell, minus the bloat.**

Raveproof collects customer testimonials with a shareable form, curates them in one calm inbox, and turns them into a wall of love you can host or embed anywhere with one script tag. No fake reviews, no cookie banner, no bloated review-management suite.

- **Live:** <https://raveproof.app-test2.workers.dev>
- **Live wall demo:** <https://raveproof.app-test2.workers.dev/w/fern-and-field> (light) · <https://raveproof.app-test2.workers.dev/w/fern-and-field-stories> (editorial)
- **Collection form demo:** <https://raveproof.app-test2.workers.dev/c/fern-and-field-story>
- **Embed demo:** <https://raveproof.app-test2.workers.dev/embed-demo>
- **Try the dashboard:** click **Try live demo** on the landing page — creates a temporary "Halcyon Studio (Demo)" workspace that expires after 48 hours.
- **Free tool:** <https://raveproof.app-test2.workers.dev/tools/testimonial-questions/> — Testimonial Questions Generator (no signup, runs in the browser, nothing stored).
- **Marketing HQ:** <https://raveproof-hq.app-test2.workers.dev/> — the AI marketing team's dashboard, content library and launch room (noindex, static).

> Public beta: every workspace gets **Pro features unlocked for free** while billing is finished. No card is collected. Pricing and an Agency waitlist are in the app; payment processing is not wired yet.

---

## Screenshots

| Landing | Collection form |
| --- | --- |
| ![Landing page](docs/landing.png) | ![Testimonial form](docs/form.png) |

| Dashboard inbox | Dashboard analytics |
| --- | --- |
| ![Inbox](docs/dashboard-inbox.png) | ![Analytics](docs/dashboard-analytics.png) |

| Public wall — light | Public wall — editorial |
| --- | --- |
| ![Light wall](docs/wall-fern-and-field.png) | ![Editorial wall](docs/wall-editorial.png) |

| Embedded widget on a demo storefront | Dashboard upgrade / plans |
| --- | --- |
| ![Embed demo](docs/embed-demo.png) | ![Plans](docs/dashboard-upgrade.png) |

More captures (mobile layouts, settings, forms, empty states, wall editor) are in [`docs/`](docs/).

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

**During public beta** (`BETA_MODE = true` in [`shared/board.ts`](shared/board.ts)), `effectivePlan()` unlocks Pro-level limits and features for Free and Pro workspaces; Agency stays gated and collects waitlist leads instead. Flip `BETA_MODE` off to enforce the table above.

## Stack

- **React 19** SPA + **Vite 8** + **Tailwind CSS v4**
- **Hono** API on **Cloudflare Workers**
- **Cloudflare D1** (SQLite) for workspaces, testimonials, forms, walls, analytics and rate limits
- **zod 4** request validation, shared TypeScript logic in `shared/board.ts`
- **TypeScript 7**, **Wrangler 4**
- Static assets served by the same Worker; `run_worker_first` only for `/api/*` and `/w/*`

No KV, R2, Queues, Durable Objects, servers or third-party paid APIs. One Worker, one D1 database, $0 infrastructure on Cloudflare's free plan.

```
worker/index.ts       Hono API, auth, public routes, /w/:slug meta-tag injection
shared/board.ts       Plans, limits, slugs, tags, URL normalization, CSV, analytics math
public/embed.js       Vanilla-JS embed widget (Shadow DOM)
migrations/           0001_init.sql — D1 schema
seed/showcase.sql     Fictional demo workspace ("Fern & Field" + "Halcyon Studio")
src/                  Landing, Auth, PublicWall, PublicForm, EmbedDemo, Dashboard tabs
tests/                Node unit tests + end-to-end integration tests against wrangler dev
scripts/prod-smoke.mjs  Read/write smoke suite for the deployed Worker
videos/               3 generated promo/product/engaging films + sources and tools
docs/                 Screenshots from Playwright runs
public/tools/         Free Testimonial Questions Generator (browser-only, no signup)
.opencode/            AI marketing team: 18 agents, 10 skills, 12 slash commands
marketing/            Marketing OS: context, research, strategy, content library, card studio, HQ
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
npm run db:migrate:local     # create local D1 tables
npm run db:seed:local        # seed fictional showcase workspace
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
node scripts/prod-smoke.mjs https://raveproof.app-test2.workers.dev
# optional: SMOKE_DNS_IP=172.67.177.217 if your ISP resolves *.workers.dev to a block page
```

The integration suite applies migrations to a throwaway D1 database, seeds the showcase data, starts `wrangler dev` on a random port, and exercises registration/login/session cookies, cross-origin blocking, plan limits, wall/form CRUD, moderation, public routes, OG rewriting, analytics, export, account deletion and rate limits. The production smoke script runs 63 read/write checks against the deployed Worker; it leaves the showcase data intact but adds a waitlist lead and rate-limit rows, so wipe those (or re-seed) after a production run.

## Demo content

Everything in the seeded showcase is **fictional and clearly labelled**:

- **Fern & Field** — a fictional ceramics studio in Yogyakarta, used for the two public showcase walls (`fern-and-field`, `fern-and-field-stories`) and the collection form `fern-and-field-story`. All 11 testimonials are written demo content, not real customers.
- **Halcyon Studio (Demo)** — a temporary workspace created by "Try live demo" with 16 sample testimonials and a 48-hour expiry; expired demo workspaces are cleaned up lazily on the next demo request.

Raveproof is meant for genuine customer feedback only; submissions are moderated before publishing, and editing exists for fixing typos or removing private details.

## Videos

Three rendered films live in [`videos/`](videos/) (not shipped in the Worker bundle):

| File | Length | Format | What it is |
| --- | --- | --- | --- |
| [`raveproof-promo.mp4`](videos/raveproof-promo.mp4) | 60 s | 1920×1080, 30 fps, H.264 + AAC | Explainer-style promo built from code (typography, UI diagrams, feature walkthrough) with a synthesized music bed |
| [`raveproof-product.mp4`](videos/raveproof-product.mp4) | 27.5 s | 1920×1080, 30 fps, H.264 + AAC | Product film cut from real captures of the deployed app — 11 shots with slow camera pushes, caption bar and music + synthesized SFX |
| [`raveproof-engaging.mp4`](videos/raveproof-engaging.mp4) | 12 s | 1080×1920, 60 fps, H.264 + AAC | Seamless vertical loop: one hero cursor travels through collect → curate → design → embed while the camera pulls out to the whole route |

Sources are plain HTML/Canvas pages rendered frame-by-frame in headless Chromium (`videos/src/*`, `videos/tools/build.mjs`, `videos/tools/render.mjs`). Audio for the product film is mixed with ffmpeg: `house-vibez.mp3` from the local `video-shotcraft` skill assets plus SFX synthesized by [`videos/tools/product-sfx.mjs`](videos/tools/product-sfx.mjs). The `video-shotcraft` skill installation here is incomplete (no reference/template/gallery files), so the product film uses the real-capture Canvas approach instead of its template; the other two films use the `explainer-default` and `explainer-engaging` skills.

## Marketing OS & free tool

Raveproof ships with a complete, working marketing department: **18 OpenCode agents**, **10 skills**, **12 slash commands**, research with receipts, a claims ledger, a 90-day content calendar, a launch room, a content library, a deterministic social-card studio and a dashboard. Everything lives in [`marketing/`](marketing/README.md) and [`.opencode/`](.opencode/).

**Free tool — Testimonial Questions Generator:** [`/tools/testimonial-questions/`](public/tools/testimonial-questions/index.html). Pick who you're asking, what just happened and the format; get a copy-ready ask message, a 3-question short version and the full question set. Runs entirely in the browser — no signup, no email gate, no network calls, nothing stored.

| Free Testimonial Questions Generator | Marketing HQ |
| --- | --- |
| ![Questions generator](docs/tool-testimonial-questions-result.png) | ![Marketing HQ](docs/hq-overview.png) |

**What the marketing OS contains**

| Area | What's shipped | Path |
| --- | --- | --- |
| Team | 18 agents (Marketing Director, Content Director + 8 content specialists, research, brand, growth, launch, CRO, partnerships, brand-editor, proof-steward) · 10 skills · 12 commands | `.opencode/` |
| Shared truth | Fact sheet + claims ledger (green/amber/red), brand kit, message house, 4 ICP personas | `marketing/context/` |
| Research | 13 competitors priced (accessed 23 Dec 2026), content-engine teardowns, 50 hooks, channel playbooks, launch/platform rules, audience/search notes with confidence labels | `marketing/research/` |
| Strategy | 90-day master plan, content strategy, SEO/AEO strategy, internal battlecards, measurement + UTM taxonomy, 13 experiment cards, 30-day launch plan, decision log | `marketing/strategy/` |
| Content library | 7 full article drafts (~11.5k words), 3 templates, 33 social posts (LinkedIn 10, X 9, Instagram 8, Threads 4, Reddit 2), 12 emails in 4 sequences, 10 video scripts, launch kit + reply bank + outreach/consent templates | `marketing/content/`, `marketing/data/` |
| Calendar | 13 weeks (W1 = 4 Jan 2027), 102 slots tied to written assets for W1–W5; Product Hunt anchor Wed 13 Jan 2027 | `marketing/data/calendar.json` |
| Visuals | 22 rendered social cards in 5 formats (Fraunces + Inter, aubergine/cream, coral highlight) with captions + alt text; HTML studio + renderer | `marketing/studio/`, `marketing/assets/social/` |
| Dashboard | Raveproof Marketing HQ — tabs for overview, team, research, strategy + launch room, searchable/filterable content library, visual gallery with lightbox, playbook + UTM builder | `marketing/hq/` → `marketing/hq-site/` |

**Run the team** (from the repo root):

```bash
opencode                     # then e.g. /marketing-brief "plan launch week"
node marketing/tools/qa.mjs  # data/schema/asset checks + banned-claims scan
```

`/content-week`, `/blog-post`, `/social-pack`, `/repurpose`, `/email-flow`, `/video-script`, `/launch-war-room`, `/proof-check`, `/growth-review`, `/landing-audit`, `/design-cards` are also available. Working from the parent `projects/` folder? Run `node marketing/tools/install-agents.mjs` (from `raveproof/`) to sync `.opencode/` there.

**Rebuild assets**

```bash
node marketing/studio/render-cards.mjs   # cards.json -> PNGs + captions.md (needs Playwright Chromium)
node marketing/tools/build-hq.mjs        # data + template -> marketing/hq-site/index.html
npx wrangler deploy -c marketing/hq-site/wrangler.jsonc   # deploy HQ as its own static Worker
```

**Honest status & guardrails**

- **Nothing in the library has been published or sent yet.** No social posts, emails, Product Hunt page, directory submissions or outreach have gone out; `data/launch.json`, `scorecards.md` and `signals.md` start empty/zero and may only be filled with observed data.
- **No marketing blog routes are implemented** for the 7 article drafts; the free tool is the only marketing page on the Worker. A stable domain/static marketing site is recommended before serious SEO.
- **No fabricated proof, ever.** Fern & Field and Halcyon Studio are fictional demo brands and labelled as such in every card, caption and screenshot. There are no real customer testimonials or logos yet, and none are claimed.
- **Facts stay exact:** Free $0 plan (1 wall/1 form/25 testimonials); during public beta Pro-level features/limits are unlocked free while billing isn't wired — no card, no billing date promised; Pro lists at $19/mo and Agency at $49/mo (waitlist only) when billing opens. Public walls and embeds use cookieless aggregate counts only; the dashboard uses a session cookie for login. Video is YouTube/Vimeo links (Pro; unlocked in beta) — no native recording or upload.
- **Research limits:** competitor pricing/features were verified on vendor pages on 23 Dec 2026 (a few flagged/blocked; see `marketing/research/README.md`). The audience/SEO note is a partial synthesis — no keyword volumes or SERPs were collected, so search clusters and personas are labelled hypotheses until Search Console data and real interviews exist.
- **QA** (`marketing/tools/qa.mjs`) validates JSON, references, rendered PNG dimensions and scans publishable copy for banned claims; it is a smoke alarm, not a replacement for the `proof-steward` gate and human review. The marketing README has the full gap list.

Full documentation: [`marketing/README.md`](marketing/README.md) · [`marketing/research/README.md`](marketing/research/README.md) · [`marketing/strategy/master-plan.md`](marketing/strategy/master-plan.md).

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
