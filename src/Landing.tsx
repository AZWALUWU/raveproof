import { useState } from 'react'
import { PLANS, WALL_THEMES, type PlanKey } from '../shared/board'
import { attempt, startDemo } from './api'
import { Icon, Logo, Stars } from './icons'
import { go } from './nav'

const SHOWCASE_CARDS = [
  { name: 'Anindya Kirana', meta: 'Pottery student', quote: 'I walked in with zero art skills and left with a mug I actually use every morning. The teachers are patient, funny, and somehow know exactly when to step in.' },
  { name: 'Bagas Wicaksono', meta: 'Café owner · Kopi Lembah', quote: 'We ordered 120 custom cups for our new café. Every single one feels slightly different, which is exactly why our customers keep asking where we got them.' },
  { name: 'Sinta Maharani', meta: 'Interior stylist', quote: 'I have sourced tableware for three client projects from Fern & Field. The glaze colours are quietly stunning and the finish is impeccable.' },
  { name: 'Bimo Aditya', meta: 'Graphic designer', quote: 'Best screen-free Sunday I have had in years. There is something grounding about shaping clay with your hands while the rain pours outside.' },
  { name: 'Yuni Astuti', meta: 'Restaurant owner · Toko Rasa', quote: 'The hand-thrown plates handle daily restaurant wear and still look like art. Orders arrive on time and packed like treasure.' },
  { name: 'Adelaide Chen', meta: 'Travel writer', quote: 'I stumbled on a drop-in class while passing through town and ended up staying three hours. It was the highlight of my trip.' },
]

const STEPS = [
  {
    n: '01', icon: 'form' as const, title: 'Send one link',
    body: 'Share your testimonial form by link, button or QR code. Customers rate you, write a note and add their name, role and company. Video links unlock on Pro.',
  },
  {
    n: '02', icon: 'inbox' as const, title: 'Curate in one inbox',
    body: 'Every submission lands as pending. Approve the keepers, feature the best ones at the top, hide the rest, or fix a typo. Nothing is published without you.',
  },
  {
    n: '03', icon: 'wall' as const, title: 'Publish a wall of love',
    body: 'Your wall goes live on its own hosted page with your brand, accent colour, a call-to-action button and a theme that matches your site.',
  },
  {
    n: '04', icon: 'code' as const, title: 'Embed it anywhere',
    body: 'Paste one div and one script tag into Webflow, Framer, WordPress, Carrd or plain HTML. The widget renders in a Shadow DOM and reports views and clicks.',
  },
]

const FAQ = [
  { q: 'Is it really free?', a: 'Yes. The Free plan is $0 and lets you collect up to 25 testimonials with 1 wall and 1 form. Right now we are in public beta, so every workspace gets Pro-level features unlocked for free while we finish billing. No card is collected.' },
  { q: 'What happens when billing opens?', a: 'Nothing breaks and nothing is charged automatically. Workspaces will keep a free tier with the limits shown on the pricing cards. If you want Pro or Agency, join the waitlist from the Upgrade tab and we will email you before billing opens.' },
  { q: 'Do I need to know how to code?', a: 'No. You can build your wall, publish it on its hosted link and share that URL without touching code. The embed is a single copy-paste snippet if you want it inside your own site.' },
  { q: 'Can I use it for client work?', a: 'Yes. The Agency plan raises the limits to 25 walls, 25 forms and 2,000 testimonials, and unlocks the Sunset theme. Each wall has its own hosted link and embed snippet, so agencies can give each client a separate wall.' },
  { q: 'Where do testimonials live?', a: 'In Raveproof: your workspace, inbox and hosted walls. You can export all of them as CSV or JSON at any time from Settings, and deleting your workspace removes the workspace, walls, forms, testimonials and analytics.' },
  { q: 'What about fake or AI-written reviews?', a: 'Raveproof is only for genuine customer feedback, and you agree to that when you sign up. Submissions are moderated before they go public, and editing a note is for fixing typos or cutting private details, not for changing what a customer meant.' },
  { q: 'What do you track on public walls and embeds?', a: 'Only aggregate counts: wall views, widget loads, button clicks, form views and form submissions, stored per workspace per day. No third-party ad trackers and no cookies on public walls or embeds.' },
  { q: 'Can customers leave video testimonials?', a: 'During the beta, Pro features are unlocked, so each note can include a YouTube or Vimeo link. On the public wall, video notes get a clear Watch button. File uploads and in-browser video recording are on the roadmap.' },
]

const PRICING_ORDER: PlanKey[] = ['free', 'pro', 'agency']

export function Landing() {
  const [demoBusy, setDemoBusy] = useState(false)
  const [demoError, setDemoError] = useState('')

  const tryDemo = async () => {
    if (demoBusy) return
    setDemoError('')
    setDemoBusy(true)
    const result = await attempt(startDemo())
    if (!result.ok) { setDemoBusy(false); setDemoError(result.error); return }
    go('/app')
  }

  const marquee = [...SHOWCASE_CARDS, ...SHOWCASE_CARDS]

  return (
    <div className="stage-bg min-h-screen overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-cream focus:px-4 focus:py-2 focus:font-bold focus:text-ink">Skip to content</a>

      <div className="relative z-10 border-b border-white/10 bg-black/25 px-4 py-2 text-center text-[0.78rem] text-mist backdrop-blur">
        <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-mint align-middle" aria-hidden="true" />
        Public beta is live: every workspace gets <strong className="font-bold text-cream">Pro features free</strong> while we finish billing. No card needed.{' '}
        <a href="#pricing" className="font-bold text-lemon underline decoration-lemon/40 underline-offset-2 hover:decoration-lemon">See plans</a>
      </div>

      <header className="sticky top-0 z-40 border-b border-white/8 bg-ink/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-3.5 sm:px-8">
          <a href="/" className="no-underline" style={{ color: 'inherit' }} aria-label="Raveproof home"><Logo className="text-[1.12rem]" /></a>
          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
            <a href="#how" className="rounded-full px-3.5 py-2 text-sm font-semibold text-mist no-underline hover:bg-white/5 hover:text-cream">How it works</a>
            <a href="#features" className="rounded-full px-3.5 py-2 text-sm font-semibold text-mist no-underline hover:bg-white/5 hover:text-cream">Features</a>
            <a href="#live" className="rounded-full px-3.5 py-2 text-sm font-semibold text-mist no-underline hover:bg-white/5 hover:text-cream">Live demo</a>
            <a href="#pricing" className="rounded-full px-3.5 py-2 text-sm font-semibold text-mist no-underline hover:bg-white/5 hover:text-cream">Pricing</a>
            <a href="#faq" className="rounded-full px-3.5 py-2 text-sm font-semibold text-mist no-underline hover:bg-white/5 hover:text-cream">FAQ</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <a href="/login" className="inline-flex rounded-full px-2.5 py-2 text-sm font-semibold text-mist no-underline hover:bg-white/5 hover:text-cream sm:px-4">Sign in</a>
            <a href="/register" className="btn btn-primary btn-sm">Start free <Icon name="arrowRight" size={15} /></a>
          </div>
        </div>
      </header>

      <main id="main">
        {/* ---------- HERO ---------- */}
        <section className="relative">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:gap-10 lg:pb-24 lg:pt-20">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-rose/30 bg-rose/10 px-3.5 py-1.5 text-xs font-bold text-[#ffb1c4]">
                <Icon name="sparkle" size={14} className="text-lemon" /> Testimonials that sell, minus the bloat
              </span>
              <h1 className="m-0 mt-6 max-w-[15ch] text-balance font-display text-[2.85rem] font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-[4.2rem] lg:text-[4.6rem]">
                Happy customers say it best. <span className="grad-text">Make sure everyone hears it.</span>
              </h1>
              <p className="m-0 mt-6 max-w-xl text-pretty text-[1.08rem] leading-relaxed text-mist sm:text-[1.16rem]">
                Raveproof gives you one link to collect testimonials, one calm inbox to curate them, and a wall of love you can
                embed on any website with a single line of code.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a href="/register" className="btn btn-primary btn-lg">Start free — no card <Icon name="arrowRight" size={18} /></a>
                <a href="/w/fern-and-field" className="btn btn-outline btn-lg">See a live wall of love <Icon name="arrowUpRight" size={17} /></a>
              </div>
              <button type="button" onClick={tryDemo} disabled={demoBusy} className="mt-4 inline-flex items-center gap-2 rounded-full border-0 bg-transparent p-0 py-1 text-sm font-semibold text-mist underline decoration-white/20 underline-offset-4 hover:text-cream hover:decoration-lemon">
                <Icon name="sparkle" size={15} className="text-lemon" />
                {demoBusy ? 'Setting up your demo workspace…' : 'Or click around a fully loaded demo workspace'}
              </button>
              {demoError && <p role="alert" className="mt-3 text-sm font-semibold text-[#ffb1c4]">{demoError}</p>}

              <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-mist" aria-label="Highlights">
                {['Free plan, no card', 'Live in 5 minutes', 'One-line embed', 'CSV + JSON export'].map(item => (
                  <li key={item} className="flex items-center gap-2"><Icon name="check" size={15} className="text-mint" /> {item}</li>
                ))}
              </ul>
            </div>

            {/* live wall mock */}
            <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
              <div className="absolute -inset-6 -z-10 rounded-[44px] bg-[radial-gradient(closest-side,rgba(255,61,110,0.28),transparent)] blur-2xl" aria-hidden="true" />
              <div className="overflow-hidden rounded-[28px] border border-white/12 bg-[#221a31]/85 shadow-[0_50px_100px_-40px_rgba(0,0,0,0.9)] backdrop-blur">
                <div className="flex items-center gap-2 border-b border-white/8 bg-black/25 px-4 py-3">
                  <span className="flex gap-1.5" aria-hidden="true"><i className="h-2.5 w-2.5 rounded-full bg-rose/80" /><i className="h-2.5 w-2.5 rounded-full bg-lemon/80" /><i className="h-2.5 w-2.5 rounded-full bg-mint/80" /></span>
                  <span className="ml-2 flex min-w-0 flex-1 items-center gap-1.5 truncate rounded-full border border-white/8 bg-black/30 px-3 py-1 font-mono text-[0.68rem] text-mist">
                    <Icon name="lock" size={11} className="text-mint" /> raveproof.app-test2.workers.dev/w/fern-and-field
                  </span>
                  <span className="hidden rounded-full bg-lemon/15 px-2 py-0.5 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-lemon sm:inline">Live demo</span>
                </div>

                <div className="bg-[#fbf6ef] px-4 pb-5 pt-5 text-[#1d1620] sm:px-6 sm:pb-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-[0.82rem] font-bold">
                      <span className="grid h-6 w-6 place-items-center rounded-lg bg-[#c96f4a] text-[0.62rem] font-extrabold text-white">FF</span>
                      Fern &amp; Field
                    </span>
                    <span className="rounded-full border border-[#eadfd3] bg-white px-2.5 py-1 text-[0.62rem] font-bold text-[#6c6173]">Visit website ↗</span>
                  </div>
                  <div className="mx-auto max-w-md pb-4 pt-6 text-center">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#c96f4a]/12 px-2.5 py-1 text-[0.58rem] font-extrabold uppercase tracking-[0.18em] text-[#a4502c]">
                      <Icon name="heart" size={9} /> Wall of love
                    </span>
                    <p className="m-0 mt-2.5 font-display text-[1.45rem] font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-[1.75rem]">Kind words from our studio table</p>
                    <p className="mx-auto mt-2 max-w-sm text-[0.76rem] leading-relaxed text-[#6c6173]">Pottery classes, custom tableware and slow-made ceramics from Yogyakarta — in our students’ and clients’ own words.</p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {SHOWCASE_CARDS.slice(0, 4).map((card, i) => (
                      <figure key={card.name} className={`m-0 break-inside-avoid rounded-2xl border border-[#eadfd3] bg-white p-3.5 shadow-[0_14px_30px_-24px_rgba(60,40,20,0.45)] ${i === 2 ? 'hidden sm:block' : ''} ${i === 1 ? 'sm:border-[#c96f4a]/55' : ''}`}>
                        <Stars value={5} size={12} className="text-[#ef9d12]" />
                        <blockquote className="m-0 mt-2 text-[0.8rem] leading-[1.55] text-[#2c2431]">“{card.quote}”</blockquote>
                        <figcaption className="mt-3 flex items-center gap-2">
                          <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-[#f7e4d3] text-[0.62rem] font-extrabold text-[#8a3c14]">{card.name.split(' ').map(w => w[0]).join('')}</span>
                          <span className="min-w-0">
                            <span className="block truncate text-[0.74rem] font-bold">{card.name}</span>
                            <span className="block truncate text-[0.64rem] text-[#6c6173]">{card.meta}</span>
                          </span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                  <p className="m-0 mt-4 text-center text-[0.62rem] text-[#9a8c85]">Sample wall for a fictional demo brand · Built with Raveproof</p>
                </div>
              </div>

              <div className="demo-card absolute -bottom-6 -left-3 hidden w-[236px] -rotate-2 sm:block lg:-left-10">
                <div className="flex items-center gap-2 text-[0.7rem] font-bold text-mint"><Icon name="bolt" size={13} /> One-line embed</div>
                <pre className="m-0 mt-2 overflow-hidden whitespace-pre-wrap break-all font-mono text-[0.66rem] leading-relaxed text-[#ffd9c2]">&lt;div data-raveproof=&quot;fern-and-field&quot;&gt;&lt;/div&gt;<br />&lt;script src=&quot;/embed.js&quot; async&gt;&lt;/script&gt;</pre>
              </div>
              <div className="demo-card float-b absolute -right-2 -top-7 hidden w-[190px] rotate-2 items-center gap-3 sm:flex lg:-right-6">
                <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-mint/15 text-mint"><Icon name="check" size={17} /></span>
                <div>
                  <p className="m-0 text-[0.78rem] font-bold leading-tight">New note approved</p>
                  <p className="m-0 mt-0.5 text-[0.68rem] text-mist">Half a second later it’s on the wall.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- MARQUEE ---------- */}
        <section className="relative border-y border-white/8 bg-black/20 py-14 sm:py-16" aria-label="Sample testimonials from demo brands">
          <div className="mx-auto mb-8 flex max-w-7xl flex-col gap-2 px-5 sm:flex-row sm:items-end sm:justify-between sm:px-8">
            <div>
              <p className="eyebrow m-0">A wall that keeps selling while you sleep</p>
              <h2 className="m-0 mt-2 max-w-2xl text-balance font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">Your best reviews shouldn’t be buried in DMs and screenshots.</h2>
            </div>
            <p className="m-0 max-w-xs text-sm leading-relaxed text-faint">Sample notes from our fictional demo brands, Fern &amp; Field and Halcyon Studio.</p>
          </div>

          <div className="marquee-mask space-y-4">
            <div className="marquee-track flex w-max gap-4 px-4">
              {marquee.map((card, i) => (
                <figure key={`a-${i}`} className="demo-card m-0 w-[330px] flex-none sm:w-[370px]">
                  <Stars value={5} size={13} className="text-lemon" />
                  <blockquote className="m-0 mt-2.5 text-pretty text-[0.92rem] leading-relaxed text-cream/90">“{card.quote}”</blockquote>
                  <figcaption className="mt-3 text-[0.78rem]"><strong className="font-bold">{card.name}</strong><span className="text-mist"> · {card.meta}</span></figcaption>
                </figure>
              ))}
            </div>
            <div className="marquee-track rev flex w-max gap-4 px-4">
              {[...marquee].reverse().map((card, i) => (
                <figure key={`b-${i}`} className="demo-card light m-0 w-[330px] flex-none sm:w-[370px]">
                  <Stars value={5} size={13} className="text-[#ef9d12]" />
                  <blockquote className="m-0 mt-2.5 text-pretty text-[0.92rem] leading-relaxed">“{card.quote}”</blockquote>
                  <figcaption className="demo-muted mt-3 text-[0.78rem]"><strong className="font-bold text-[#1d1620]">{card.name}</strong> · {card.meta}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- HOW IT WORKS ---------- */}
        <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow m-0">From happy customer to homepage proof</p>
            <h2 className="m-0 mt-3 text-balance font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-5xl">Four steps. No Zapier, no plugin maze.</h2>
            <p className="m-0 mt-4 text-pretty text-[1.04rem] leading-relaxed text-mist">You do not need a developer to get proof live. You need a link, a minute of moderation and one copy-paste.</p>
          </div>

          <ol className="m-0 mt-14 grid list-none gap-4 p-0 md:grid-cols-2 xl:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.n} className="card rise relative flex flex-col p-6" style={{ animationDelay: `${i * 70}ms` }}>
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-rose/25 to-tangerine/15 text-[#ffb199]"><Icon name={step.icon} size={22} /></span>
                  <span className="font-mono text-sm font-bold text-white/25">{step.n}</span>
                </div>
                <h3 className="m-0 mt-5 font-display text-xl font-extrabold tracking-tight">{step.title}</h3>
                <p className="m-0 mt-2.5 text-[0.93rem] leading-relaxed text-mist">{step.body}</p>
                {i === 0 && (
                  <div className="mt-5 rounded-2xl border border-line bg-ink/50 p-3.5">
                    <Stars value={5} size={15} className="text-lemon" />
                    <p className="m-0 mt-2 text-sm leading-snug text-cream/85">“The process felt calm, clear and one step ahead of us.”</p>
                    <div className="mt-3 flex gap-2">
                      <span className="h-7 flex-1 rounded-lg border border-line bg-white/5 px-2.5 py-1.5 text-[0.64rem] text-faint">Your name</span>
                      <span className="h-7 flex-[1.4] rounded-lg bg-rose px-2.5 py-1.5 text-center text-[0.64rem] font-extrabold text-white">Send note</span>
                    </div>
                  </div>
                )}
                {i === 1 && (
                  <div className="mt-5 space-y-2">
                    <div className="flex items-center gap-2 rounded-xl border border-rose/25 bg-rose/8 px-3 py-2 text-xs"><span className="h-2 w-2 flex-none rounded-full bg-lemon" /><span className="truncate font-semibold">New note from Tiara Anggraini</span><span className="ml-auto flex-none rounded-full bg-rose/20 px-2 py-0.5 text-[0.62rem] font-bold text-[#ffb1c4]">Pending</span></div>
                    <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/3 px-3 py-2 text-xs text-mist"><span className="h-2 w-2 flex-none rounded-full bg-mint" /><span className="truncate">Note from Maya Kusuma</span><span className="ml-auto flex-none rounded-full bg-mint/15 px-2 py-0.5 text-[0.62rem] font-bold text-mint">Approved</span></div>
                  </div>
                )}
                {i === 2 && (
                  <div className="mt-5 overflow-hidden rounded-2xl border border-line">
                    <div className="bg-gradient-to-br from-[#1c142b] to-[#2a1538] p-3.5 text-center">
                      <p className="m-0 text-[0.56rem] font-extrabold uppercase tracking-[0.2em] text-[#ff9bb2]">Wall of love</p>
                      <p className="m-0 mt-1.5 font-display text-[0.98rem] font-extrabold leading-tight">Brands that bloomed with us</p>
                      <span className="mt-2.5 inline-block rounded-full bg-gradient-to-r from-rose to-tangerine px-3 py-1 text-[0.64rem] font-extrabold text-ink">Start a project</span>
                    </div>
                  </div>
                )}
                {i === 3 && (
                  <div className="mt-5 rounded-2xl border border-line bg-ink/60 p-3.5 font-mono text-[0.66rem] leading-relaxed text-[#ffd9c2]">
                    <span className="text-faint">&lt;!-- your landing page --&gt;</span><br />
                    &lt;div data-raveproof=<br />&nbsp;&nbsp;&quot;your-wall-slug&quot;&gt;&lt;/div&gt;<br />
                    &lt;script src=&quot;/embed.js&quot;<br />&nbsp;&nbsp;async&gt;&lt;/script&gt;
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- FEATURES / BENTO ---------- */}
        <section id="features" className="relative scroll-mt-20 border-y border-white/8 bg-black/20">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-end">
              <div>
                <p className="eyebrow m-0">Everything you need, nothing you don’t</p>
                <h2 className="m-0 mt-3 max-w-xl text-balance font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-5xl">Proof that looks like your brand, not a plugin.</h2>
              </div>
              <p className="m-0 max-w-lg text-pretty text-[1.02rem] leading-relaxed text-mist lg:justify-self-end">
                Most testimonial tools charge enterprise prices for survey automation you will never open. Raveproof sticks to the three things that move revenue: collect, curate, publish — and makes all three a pleasure to use.
              </p>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-6">
              {/* Themes */}
              <article className="card flex flex-col gap-5 p-6 md:col-span-4 lg:flex-row lg:items-center">
                <div className="min-w-0 flex-1">
                  <span className="chip chip-lemon"><Icon name="layers" size={13} /> Four wall themes</span>
                  <h3 className="m-0 mt-4 font-display text-2xl font-extrabold tracking-tight">Pick a mood that matches your brand.</h3>
                  <p className="m-0 mt-2.5 text-[0.94rem] leading-relaxed text-mist">From warm Daylight to editorial serif pull-quotes, deep Midnight and the peachy Sunset gradient. Every wall takes your own accent colour, logo and call-to-action.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {WALL_THEMES.map(theme => <span key={theme.key} className="chip">{theme.label}</span>)}
                  </div>
                </div>
                <div className="grid flex-none grid-cols-2 gap-2.5 lg:w-[280px]">
                  <div className="rounded-2xl border border-[#eadfd3] bg-[#fbf6ef] p-3 text-[#1d1620]">
                    <span className="block h-1.5 w-8 rounded-full bg-rose" />
                    <p className="m-0 mt-2 font-display text-[0.72rem] font-extrabold leading-tight">Kind words from our table</p>
                    <div className="mt-2 rounded-lg border border-[#eadfd3] bg-white p-2 text-[0.6rem] leading-snug">“Left with a mug I use every morning.”</div>
                  </div>
                  <div className="rounded-2xl border border-[#33264b] bg-[radial-gradient(120px_80px_at_10%_0%,rgba(139,92,246,0.5),transparent),#0f0a18] p-3 text-[#f7f1ff]">
                    <span className="block h-1.5 w-8 rounded-full bg-lemon" />
                    <p className="m-0 mt-2 font-display text-[0.72rem] font-extrabold leading-tight">Why teams keep coming back</p>
                    <div className="mt-2 rounded-lg border border-[#33264b] bg-[#1c142b] p-2 text-[0.6rem] leading-snug">“Conversion on our landing page doubled.”</div>
                  </div>
                  <div className="rounded-2xl border border-[#d9cfbf] bg-[#f4efe5] p-3 text-[#1b1612]">
                    <span className="inline-block h-[1.5px] w-8 bg-[#b07c22]" />
                    <p className="m-0 mt-2 font-serif text-[0.74rem] font-semibold leading-tight">Slow mornings, happy students</p>
                    <p className="m-0 mt-2 font-serif text-[0.62rem] leading-snug">“The clearest process I have been through.”</p>
                  </div>
                  <div className="rounded-2xl border border-[#e9d3e0] bg-[linear-gradient(150deg,#ffe9da,#ffdce3_48%,#e9dcff)] p-3 text-[#2a1334]">
                    <span className="block h-1.5 w-8 rounded-full bg-grape" />
                    <p className="m-0 mt-2 font-display text-[0.72rem] font-extrabold leading-tight">Loved by our community</p>
                    <div className="mt-2 rounded-lg border border-white/60 bg-white/70 p-2 text-[0.6rem] leading-snug">“Worth every rupiah.”</div>
                  </div>
                </div>
              </article>

              {/* Embed */}
              <article className="card flex flex-col p-6 md:col-span-2">
                <span className="chip chip-mint"><Icon name="code" size={13} /> One-line embed</span>
                <h3 className="m-0 mt-4 font-display text-2xl font-extrabold tracking-tight">Lives inside your own pages.</h3>
                <p className="m-0 mt-2.5 text-[0.94rem] leading-relaxed text-mist">No iframe box, no styles bleeding in. The widget renders in its own Shadow DOM and follows the wall’s theme and accent.</p>
                <div className="mt-auto pt-5">
                  <pre className="m-0 overflow-x-auto rounded-2xl border border-line bg-ink/70 p-4 font-mono text-[0.7rem] leading-relaxed text-[#ffd9c2]">&lt;div data-raveproof=&quot;slug&quot;&gt;&lt;/div&gt;
&lt;script src=&quot;/embed.js&quot; async&gt;&lt;/script&gt;</pre>
                </div>
              </article>

              {/* Video */}
              <article className="card flex flex-col p-6 md:col-span-2">
                <span className="chip chip-rose"><Icon name="playFill" size={12} /> Video links</span>
                <h3 className="m-0 mt-4 font-display text-2xl font-extrabold tracking-tight">Hear it in their own voice.</h3>
                <p className="m-0 mt-2.5 text-[0.94rem] leading-relaxed text-mist">Customers can attach a YouTube or Vimeo link to their note. Approved videos get a clear Watch chip on cards and in embeds.</p>
                <div className="mt-auto space-y-2 pt-5">
                  <div className="rounded-2xl border border-line bg-white/4 p-3">
                    <div className="flex items-center justify-between gap-2"><Stars value={5} size={12} className="text-lemon" /><span className="chip chip-rose !py-0.5 !text-[0.66rem]"><Icon name="playFill" size={9} /> Video</span></div>
                    <p className="m-0 mt-2 text-[0.8rem] leading-snug text-cream/85">“My partner and I made our wedding favours in one Saturday workshop.”</p>
                  </div>
                </div>
              </article>

              {/* Analytics */}
              <article className="card flex flex-col p-6 md:col-span-2">
                <span className="chip chip-grape"><Icon name="chart" size={13} /> Honest analytics</span>
                <h3 className="m-0 mt-4 font-display text-2xl font-extrabold tracking-tight">See what your proof is doing.</h3>
                <p className="m-0 mt-2.5 text-[0.94rem] leading-relaxed text-mist">Wall views, widget loads, button clicks, form views and submissions — rolled into 14-day charts with a conversion rate. No cookies, no ad trackers.</p>
                <div className="mt-auto flex items-end gap-1.5 pt-5" aria-hidden="true">
                  {[34, 52, 40, 68, 58, 82, 74, 96, 88, 100, 78, 92, 70, 84].map((h, i) => (
                    <span key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-grape/40 to-rose/90" style={{ height: `${Math.round(h * 0.62)}px` }} />
                  ))}
                </div>
              </article>

              {/* Moderation */}
              <article className="card flex flex-col p-6 md:col-span-2">
                <span className="chip"><Icon name="shield" size={13} /> Moderation built in</span>
                <h3 className="m-0 mt-4 font-display text-2xl font-extrabold tracking-tight">You decide what goes public.</h3>
                <p className="m-0 mt-2.5 text-[0.94rem] leading-relaxed text-mist">Notes start as pending. Approve, hide, feature at the top, or edit a typo. The public wall only ever shows approved notes.</p>
                <div className="mt-auto space-y-1.5 pt-5 text-[0.76rem]">
                  {[['Pending', 'bg-lemon/15 text-lemon', 'Tiara Anggraini'], ['Approved', 'bg-mint/15 text-mint', 'Maya Kusuma'], ['Featured', 'bg-rose/15 text-[#ffb1c4]', 'Sarah Lim']].map(([label, tone, name]) => (
                    <div key={label} className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/3 px-3 py-2"><span className={`rounded-full px-2 py-0.5 text-[0.64rem] font-bold ${tone}`}>{label}</span><span className="truncate font-semibold text-cream/85">{name}</span></div>
                  ))}
                </div>
              </article>

              {/* Hosted pages + export */}
              <article className="card flex flex-col p-6 md:col-span-4 md:flex-row md:gap-8">
                <div className="min-w-0 flex-1">
                  <span className="chip chip-mint"><Icon name="globe" size={13} /> Hosted pages included</span>
                  <h3 className="m-0 mt-4 font-display text-2xl font-extrabold tracking-tight">A polished home for every wall — and your data stays yours.</h3>
                  <p className="m-0 mt-2.5 text-[0.94rem] leading-relaxed text-mist">Each wall gets a shareable hosted URL with its own title and description meta tags, so pasted links preview beautifully in chat and social. Export everything as CSV or JSON whenever you like.</p>
                </div>
                <ul className="m-0 mt-5 flex flex-none list-none flex-col gap-2 p-0 text-sm md:mt-0 md:w-[240px] md:justify-center">
                  {['SEO-ready title + description tags', 'Hosted wall + hosted form pages', 'CSV and JSON export', 'Delete workspace on demand'].map(item => (
                    <li key={item} className="flex items-start gap-2 text-mist"><Icon name="check" size={16} className="mt-0.5 flex-none text-mint" /> {item}</li>
                  ))}
                </ul>
              </article>

              {/* Agency */}
              <article className="card flex flex-col p-6 md:col-span-2">
                <span className="chip chip-rose"><Icon name="users" size={13} /> Agency-ready</span>
                <h3 className="m-0 mt-4 font-display text-2xl font-extrabold tracking-tight">One wall per client.</h3>
                <p className="m-0 mt-2.5 text-[0.94rem] leading-relaxed text-mist">Run separate forms and walls for every brand you work with, each with its own accent, link and embed snippet. Agency raises every limit.</p>
              </article>
            </div>
          </div>
        </section>

        {/* ---------- LIVE DEMO ---------- */}
        <section id="live" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow m-0">Kick the tires</p>
              <h2 className="m-0 mt-3 max-w-2xl text-balance font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-5xl">Don’t take our word for it. (That’s the whole point.)</h2>
            </div>
            <p className="m-0 max-w-sm text-sm leading-relaxed text-mist">Three real, working pages powered by the same Raveproof app — all using a fictional demo brand so you can see the real thing without fake customer claims.</p>
          </div>

          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            <a href="/w/fern-and-field" className="card group flex flex-col p-6 no-underline transition-transform hover:-translate-y-1" style={{ color: 'inherit' }}>
              <div className="relative mb-5 overflow-hidden rounded-2xl border border-[#eadfd3] bg-[#fbf6ef] p-4 text-[#1d1620]">
                <p className="m-0 text-center text-[0.56rem] font-extrabold uppercase tracking-[0.2em] text-[#a4502c]">Wall of love</p>
                <p className="m-0 mt-1 text-center font-display text-[1.05rem] font-extrabold leading-tight tracking-tight">Kind words from our studio table</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-[#eadfd3] bg-white p-2.5 text-[0.64rem] leading-snug"><Stars value={5} size={10} className="text-[#ef9d12]" /><p className="m-0 mt-1.5">“Left with a mug I actually use every morning.”</p></div>
                  <div className="rounded-xl border border-[#eadfd3] bg-white p-2.5 text-[0.64rem] leading-snug"><Stars value={5} size={10} className="text-[#ef9d12]" /><p className="m-0 mt-1.5">“Every single one feels slightly different.”</p></div>
                </div>
              </div>
              <span className="chip chip-lemon w-fit"><Icon name="wall" size={13} /> Hosted wall</span>
              <h3 className="m-0 mt-3 font-display text-xl font-extrabold tracking-tight">/w/fern-and-field</h3>
              <p className="m-0 mt-2 flex-1 text-[0.92rem] leading-relaxed text-mist">A live, public wall with the Daylight theme, clickable call-to-action and a real embed-ready data feed.</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-lemon">Open the wall <Icon name="arrowUpRight" size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            </a>

            <a href="/c/fern-and-field-story" className="card group flex flex-col p-6 no-underline transition-transform hover:-translate-y-1" style={{ color: 'inherit' }}>
              <div className="relative mb-5 overflow-hidden rounded-2xl border border-[#eadfd3] bg-[linear-gradient(160deg,#fcf8f2,#f5eadb)] p-4 text-center text-[#1d1620]">
                <p className="m-0 text-[0.56rem] font-extrabold uppercase tracking-[0.18em] text-[#c96f4a]">Share your Fern &amp; Field story</p>
                <p className="m-0 mx-auto mt-1 max-w-[22ch] font-serif text-[1rem] font-semibold leading-tight">What did you love about your class or order?</p>
                <div className="mt-2.5 flex justify-center gap-1 text-[#ef9d12]" aria-hidden="true">{[1, 2, 3, 4, 5].map(n => <Icon key={n} name="star" size={13} />)}</div>
                <div className="mx-auto mt-2.5 h-10 w-[88%] rounded-lg border border-[#e6dacd] bg-white px-2 py-1.5 text-left text-[0.58rem] text-[#9a8c85]">What did you love? What changed for you?</div>
                <span className="mt-2 inline-block rounded-full bg-[#c96f4a] px-4 py-1.5 text-[0.62rem] font-extrabold text-white">Send my testimonial</span>
              </div>
              <span className="chip chip-grape w-fit"><Icon name="form" size={13} /> Public form</span>
              <h3 className="m-0 mt-3 font-display text-xl font-extrabold tracking-tight">/c/fern-and-field-story</h3>
              <p className="m-0 mt-2 flex-1 text-[0.92rem] leading-relaxed text-mist">The customer-facing form: star rating, written note, optional video link and a warm thank-you. Submissions arrive as pending.</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-lemon">Try the form <Icon name="arrowUpRight" size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            </a>

            <a href="/embed-demo" className="card group flex flex-col p-6 no-underline transition-transform hover:-translate-y-1" style={{ color: 'inherit' }}>
              <div className="relative mb-5 overflow-hidden rounded-2xl border border-[#ead9c6] bg-[linear-gradient(150deg,#f6cda9,#eda26f_48%,#d77a49)] p-4 text-[#2a1c15]">
                <span className="rounded-full bg-white/80 px-2.5 py-1 text-[0.56rem] font-extrabold uppercase tracking-[0.14em] text-[#7a3f22]">Demo storefront</span>
                <p className="m-0 mt-2.5 max-w-[16ch] font-serif text-[1.15rem] font-semibold leading-[1.05]">Slow-made ceramics for everyday rituals.</p>
                <div className="mt-3 rounded-xl border border-[#2a1c15]/20 bg-[#2a1c15] p-2.5 font-mono text-[0.58rem] leading-relaxed text-[#ffd9c2]">&lt;div data-raveproof=&quot;fern-and-field&quot;&gt;&lt;/div&gt;</div>
              </div>
              <span className="chip chip-mint w-fit"><Icon name="code" size={13} /> Live embed</span>
              <h3 className="m-0 mt-3 font-display text-xl font-extrabold tracking-tight">/embed-demo</h3>
              <p className="m-0 mt-2 flex-1 text-[0.92rem] leading-relaxed text-mist">A separate storefront page with the real embed script dropped in. The wall renders in its own Shadow DOM with zero CSS bleed.</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-lemon">See the embed <Icon name="arrowUpRight" size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            </a>
          </div>

          <div className="card mt-6 flex flex-col items-start justify-between gap-5 border-rose/25 bg-[linear-gradient(110deg,rgba(255,61,110,0.14),rgba(255,138,61,0.08)_55%,rgba(139,92,246,0.12))] p-7 sm:flex-row sm:items-center">
            <div>
              <h3 className="m-0 font-display text-2xl font-extrabold tracking-tight">Want to feel the dashboard too?</h3>
              <p className="m-0 mt-1.5 max-w-xl text-[0.95rem] leading-relaxed text-mist">The demo workspace loads Halcyon Studio with 16 notes (3 waiting in the inbox), 2 walls, 2 forms and two weeks of analytics. It’s a scratchpad — approve, edit and delete freely. Expires in 48 hours.</p>
              {demoError && <p role="alert" className="mt-3 text-sm font-semibold text-[#ffb1c4]">{demoError}</p>}
            </div>
            <button type="button" onClick={tryDemo} disabled={demoBusy} className="btn btn-primary btn-lg flex-none">
              <Icon name="sparkle" size={18} /> {demoBusy ? 'Setting it up…' : 'Open the demo workspace'}
            </button>
          </div>
        </section>

        {/* ---------- PRICING ---------- */}
        <section id="pricing" className="relative scroll-mt-20 border-y border-white/8 bg-black/25">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow m-0">Flat pricing, no enterprise maze</p>
              <h2 className="m-0 mt-3 text-balance font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-5xl">Start free. Upgrade only when the proof is working.</h2>
            </div>

            <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-lemon/30 bg-lemon/8 px-4 py-3.5 text-sm leading-relaxed text-[#ffe9bf] sm:items-center">
              <Icon name="sparkle" size={18} className="mt-0.5 flex-none text-lemon sm:mt-0" />
              <p className="m-0"><strong className="font-bold text-lemon">Public beta:</strong> billing isn’t open yet, so every workspace gets Pro features unlocked free right now (5 walls, 5 forms, 250 testimonials, video links, 3 themes, branding removed). Prices below are what we plan to charge when billing opens. Join the waitlist inside your workspace and we’ll email you first.</p>
            </div>

            <div className="mt-10 grid items-stretch gap-5 lg:grid-cols-3">
              {PRICING_ORDER.map(key => {
                const plan = PLANS[key]
                const isPro = key === 'pro'
                const badge = key === 'free' ? 'Free forever' : isPro ? 'Unlocked free in beta' : 'Waitlist open'
                return (
                  <article key={key} className={`card relative flex flex-col p-7 ${isPro ? 'border-rose/50 bg-[linear-gradient(165deg,rgba(255,61,110,0.14),rgba(34,26,49,0.92)_42%)] shadow-[0_36px_80px_-40px_rgba(255,61,110,0.55)] lg:-mt-3 lg:mb-[-12px]' : ''}`}>
                    {isPro && <span className="grad-bg absolute -top-3 left-7 rounded-full px-3 py-1 text-[0.66rem] font-extrabold uppercase tracking-[0.12em] text-[#1c0f17]">Most popular</span>}
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="m-0 font-display text-xl font-extrabold tracking-tight">{plan.name}</h3>
                      <span className={`chip ${isPro ? 'chip-lemon' : key === 'agency' ? 'chip-grape' : 'chip-mint'}`}>{badge}</span>
                    </div>
                    <p className="m-0 mt-1.5 text-sm text-mist">{plan.blurb}</p>
                    <p className="m-0 mt-6 flex items-baseline gap-1.5">
                      <span className="font-display text-5xl font-extrabold tracking-[-0.04em]">${plan.price}</span>
                      <span className="text-sm font-medium text-mist">/ month</span>
                    </p>
                    <p className="m-0 mt-1 text-xs text-faint">{plan.price === 0 ? 'No card, no trial clock.' : key === 'pro' ? 'Billed monthly when billing opens.' : 'Monthly, when billing opens.'}</p>

                    <ul className="m-0 mt-6 flex list-none flex-col gap-2.5 p-0 text-[0.92rem]">
                      {plan.features.map(feature => (
                        <li key={feature} className="flex items-start gap-2.5 text-cream/90"><Icon name="check" size={16} className="mt-0.5 flex-none text-mint" /> {feature}</li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-8">
                      {key === 'free' && <a href="/register" className="btn btn-outline w-full">Start free <Icon name="arrowRight" size={16} /></a>}
                      {key === 'pro' && <a href="/register" className="btn btn-primary w-full">Start free — Pro unlocked <Icon name="arrowRight" size={16} /></a>}
                      {key === 'agency' && <a href="/register" className="btn btn-outline w-full">Start free, then join waitlist</a>}
                    </div>
                  </article>
                )
              })}
            </div>
            <p className="m-0 mt-8 text-center text-xs leading-relaxed text-faint">Prices in USD. No transaction fees, no per-seat charges, no lock-in. Export your testimonials any time.</p>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="mx-auto max-w-4xl scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
          <div className="text-center">
            <p className="eyebrow m-0">Straight answers</p>
            <h2 className="m-0 mt-3 text-balance font-display text-4xl font-extrabold tracking-[-0.035em] sm:text-5xl">Questions people ask before signing up.</h2>
          </div>
          <div className="mt-10 space-y-3">
            {FAQ.map(item => (
              <details key={item.q} className="group card px-5 py-0 open:bg-panel-2/70 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4.5 text-left font-display text-[1.05rem] font-bold tracking-tight marker:hidden [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="grid h-7 w-7 flex-none place-items-center rounded-full border border-line text-mist transition-transform group-open:rotate-45" aria-hidden="true"><Icon name="plus" size={14} /></span>
                </summary>
                <p className="m-0 max-w-3xl pb-5 pr-8 text-[0.95rem] leading-relaxed text-mist">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------- FINAL CTA ---------- */}
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="relative overflow-hidden rounded-[36px] border border-white/12 bg-[linear-gradient(115deg,#3a0f2c_0%,#24102f_42%,#2c1630_70%,#3b1a19_100%)] px-6 py-14 text-center sm:px-12 sm:py-20">
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-rose/30 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-28 -right-16 h-80 w-80 rounded-full bg-tangerine/20 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 rounded-full bg-grape/25 blur-3xl" aria-hidden="true" />
            <div className="relative">
              <div className="mb-6 flex justify-center gap-1.5 text-lemon" aria-hidden="true">{[1, 2, 3, 4, 5].map(n => <Icon key={n} name="star" size={20} />)}</div>
              <h2 className="m-0 mx-auto max-w-3xl text-balance font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-[3.5rem]">
                You already have happy customers. <span className="grad-text">Give them a stage.</span>
              </h2>
              <p className="m-0 mx-auto mt-5 max-w-xl text-pretty text-[1.05rem] leading-relaxed text-mist">
                Create your free workspace, send your first form link today, and publish a wall of love you’ll be proud to link to.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a href="/register" className="btn btn-primary btn-lg">Start free — no card <Icon name="arrowRight" size={18} /></a>
                <button type="button" onClick={tryDemo} disabled={demoBusy} className="btn btn-outline btn-lg"><Icon name="sparkle" size={17} className="text-lemon" /> {demoBusy ? 'Setting it up…' : 'Try the demo workspace'}</button>
              </div>
              {demoError && <p role="alert" className="mt-4 text-sm font-semibold text-[#ffb1c4]">{demoError}</p>}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/8 bg-black/25">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
            <div className="max-w-sm">
              <Logo className="text-[1.1rem]" />
              <p className="m-0 mt-4 text-sm leading-relaxed text-mist">Collect testimonials with a link, curate them in one inbox, and turn them into a wall of love you can embed anywhere.</p>
              <p className="m-0 mt-4 text-xs leading-relaxed text-faint">Raveproof is in public beta. Sample testimonials across this site come from fictional demo brands (Fern &amp; Field, Halcyon Studio) and are labeled as samples. We would rather show you an honest demo than invent customers we don’t have.</p>
            </div>
            <div>
              <h3 className="m-0 text-xs font-bold uppercase tracking-[0.16em] text-faint">Product</h3>
              <ul className="m-0 mt-4 list-none space-y-2.5 p-0 text-sm">
                {[['Live wall demo', '/w/fern-and-field'], ['Public form demo', '/c/fern-and-field-story'], ['Embed demo', '/embed-demo'], ['Themes', '/w/fern-and-field-stories'], ['Pricing', '#pricing']].map(([label, href]) => (
                  <li key={label}><a href={href} className="text-mist no-underline hover:text-cream">{label}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="m-0 text-xs font-bold uppercase tracking-[0.16em] text-faint">Workspace</h3>
              <ul className="m-0 mt-4 list-none space-y-2.5 p-0 text-sm">
                {[['Start free', '/register'], ['Sign in', '/login'], ['Open app', '/app'], ['Build a wall', '/register']].map(([label, href]) => (
                  <li key={label}><a href={href} className="text-mist no-underline hover:text-cream">{label}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="m-0 text-xs font-bold uppercase tracking-[0.16em] text-faint">Project</h3>
              <ul className="m-0 mt-4 list-none space-y-2.5 p-0 text-sm">
                <li><a href="https://github.com/AZWALUWU/raveproof" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-mist no-underline hover:text-cream">Source on GitHub <Icon name="arrowUpRight" size={13} /></a></li>
                <li><span className="text-mist">Built by Azwa Luwu</span></li>
                <li><span className="inline-flex items-center gap-1.5 text-mist"><span className="h-1.5 w-1.5 rounded-full bg-mint" aria-hidden="true" /> Public beta, Dec 2026</span></li>
                <li><span className="text-mist">Cloudflare Workers + D1</span></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-2 border-t border-white/8 pt-6 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
            <p className="m-0">© 2026 Raveproof. Built for genuine testimonials only — no fake or AI-invented reviews.</p>
            <p className="m-0">Collect · Curate · Publish</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
