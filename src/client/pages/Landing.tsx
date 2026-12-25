import { useState } from 'react'
import { PLANS, WALL_THEMES, type PlanKey, type ThemeKey } from '../../shared/board'
import { attempt, startDemo } from '../api/client'
import { Icon, Logo, Stars } from '../components/icons'
import { CopyButton } from '../components/ui'
import { go } from '../lib/nav'

const SHOWCASE_CARDS = [
  { name: 'Anindya Kirana', meta: 'Pottery student', quote: 'I walked in with zero art skills and left with a mug I actually use every morning. The teachers are patient, funny, and somehow know exactly when to step in.' },
  { name: 'Bagas Wicaksono', meta: 'Café owner, Kopi Lembah', quote: 'We ordered 120 custom cups for our new café. Every single one feels slightly different, which is exactly why our customers keep asking where we got them.' },
  { name: 'Sinta Maharani', meta: 'Interior stylist', quote: 'I have sourced tableware for three client projects from Fern & Field. The glaze colours are quietly stunning and the finish is impeccable.' },
  { name: 'Bimo Aditya', meta: 'Graphic designer', quote: 'Best screen-free Sunday I have had in years. There is something grounding about shaping clay with your hands while the rain pours outside.' },
  { name: 'Yuni Astuti', meta: 'Restaurant owner, Toko Rasa', quote: 'The hand-thrown plates handle daily restaurant wear and still look like art. Orders arrive on time and packed like treasure.' },
  { name: 'Adelaide Chen', meta: 'Travel writer', quote: 'I stumbled on a drop-in class while passing through town and ended up staying three hours. It was the highlight of my trip.' },
]

const STEPS = [
  {
    n: '01', title: 'Send one link',
    body: 'Share your testimonial form by link, button or QR code. Customers rate you, write a note and add their name, role and company. Video links unlock on Pro.',
    visual: 'form' as const,
  },
  {
    n: '02', title: 'Curate in one inbox',
    body: 'Every submission lands as pending. Approve the keepers, feature the best ones at the top, hide the rest, or fix a typo. Nothing is published without you.',
    visual: 'inbox' as const,
  },
  {
    n: '03', title: 'Publish a wall of love',
    body: 'Your wall goes live on its own hosted page with your brand, accent colour, a call-to-action button and a theme that matches your site.',
    visual: 'wall' as const,
  },
  {
    n: '04', title: 'Embed it anywhere',
    body: 'Paste one div and one script tag into Webflow, Framer, WordPress, Carrd or plain HTML. The widget renders in a Shadow DOM and reports views and clicks.',
    visual: 'code' as const,
  },
]

const FAQ = [
  { q: 'Is it really free?', a: 'Yes. The Free plan is $0 and lets you collect up to 25 testimonials with 1 wall and 1 form. Right now we are in public beta, so every workspace gets Pro-level features unlocked for free while we finish billing. No card is collected.' },
  { q: 'What happens when billing opens?', a: 'Nothing breaks and nothing is charged automatically. Workspaces will keep a free tier with the limits shown in the plan comparison. If you want Pro or Agency, join the waitlist from the Upgrade tab and we will email you before billing opens.' },
  { q: 'Do I need to know how to code?', a: 'No. You can build your wall, publish it on its hosted link and share that URL without touching code. The embed is a single copy-paste snippet if you want it inside your own site.' },
  { q: 'Can I use it for client work?', a: 'Yes. The Agency plan raises the limits to 25 walls, 25 forms and 2,000 testimonials, and unlocks the Sunset theme. Each wall has its own hosted link and embed snippet, so agencies can give each client a separate wall.' },
  { q: 'Where do testimonials live?', a: 'In Raveproof: your workspace, inbox and hosted walls. You can export all of them as CSV or JSON at any time from Settings, and deleting your workspace removes the workspace, walls, forms, testimonials and analytics.' },
  { q: 'What about fake or AI-written reviews?', a: 'Raveproof is only for genuine customer feedback, and you agree to that when you sign up. Submissions are moderated before they go public, and editing a note is for fixing typos or cutting private details, not for changing what a customer meant.' },
  { q: 'What do you track on public walls and embeds?', a: 'Only aggregate counts: wall views, widget loads, button clicks, form views and form submissions, stored per workspace per day. No third-party ad trackers and no cookies on public walls or embeds.' },
  { q: 'Can customers leave video testimonials?', a: 'During the beta, Pro features are unlocked, so each note can include a YouTube or Vimeo link. On the public wall, video notes get a clear Watch button. File uploads and in-browser video recording are on the roadmap.' },
]

const PRICING_ORDER: PlanKey[] = ['free', 'pro', 'agency']

const PLAN_ROWS: { label: string; value: (key: PlanKey) => string }[] = [
  { label: 'Walls of love', value: key => String(PLANS[key].walls) },
  { label: 'Collection forms', value: key => String(PLANS[key].forms) },
  { label: 'Testimonials', value: key => PLANS[key].testimonials.toLocaleString('en-US') },
  { label: 'Video links', value: key => (PLANS[key].video ? 'Included' : 'Not included') },
  { label: 'Wall themes', value: key => PLANS[key].themes.length === 4 ? 'All four, including Sunset' : PLANS[key].themes.map(t => t[0].toUpperCase() + t.slice(1)).join(', ') },
  { label: 'Raveproof branding', value: key => (PLANS[key].hideBranding ? 'Can be hidden' : 'Shown on walls') },
]

const SNIPPET = '<div data-raveproof="your-wall-slug"></div>\n<script src="https://raveproof.app-test2.workers.dev/embed.js" async></script>'

const THEME_LOOKS: Record<ThemeKey, { bg: string; ink: string; muted: string; card: string; line: string; accent: string; onAccent: string; serif?: boolean }> = {
  light: { bg: '#fbf6ef', ink: '#1d1620', muted: '#61566a', card: '#ffffff', line: '#e4d8ca', accent: '#b9542f', onAccent: '#ffffff' },
  midnight: { bg: '#12101a', ink: '#f5f0e6', muted: '#b9b0c4', card: '#1d1a29', line: '#383247', accent: '#e0a800', onAccent: '#1d1a29' },
  editorial: { bg: '#f4efe5', ink: '#1b1612', muted: '#61574a', card: 'transparent', line: '#d9cfbf', accent: '#b3261e', onAccent: '#ffffff', serif: true },
  sunset: { bg: '#fbe4d8', ink: '#2a1334', muted: '#57405f', card: '#fffaf6', line: '#e6cfd9', accent: '#6b3fa0', onAccent: '#ffffff' },
}

type PreviewTab = 'wall' | 'inbox' | 'analytics'

function ProductPreview() {
  const [tab, setTab] = useState<PreviewTab>('wall')
  const tabs: { key: PreviewTab; label: string; icon: 'wall' | 'inbox' | 'chart' }[] = [
    { key: 'wall', label: 'Wall', icon: 'wall' },
    { key: 'inbox', label: 'Inbox', icon: 'inbox' },
    { key: 'analytics', label: 'Analytics', icon: 'chart' },
  ]

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper px-4 py-3">
        <span className="flex min-w-0 items-center gap-2 text-sm font-bold">
          <span className="grid h-6 w-6 flex-none place-items-center rounded-md bg-[#2f6f5f] text-[0.62rem] font-bold text-white" aria-hidden="true">HS</span>
          <span className="truncate">Halcyon Studio</span>
        </span>
        <span className="chip">Demo data</span>
      </div>

      <div className="border-b border-line px-3 py-2">
        <div className="flex gap-1" role="group" aria-label="Product preview">
          {tabs.map(item => (
            <button
              key={item.key} type="button" onClick={() => setTab(item.key)} aria-pressed={tab === item.key}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 text-sm font-semibold transition-colors ${tab === item.key ? 'bg-paper-2 text-cream' : 'text-mist hover:bg-paper hover:text-cream'}`}
            >
              <Icon name={item.icon} size={15} className={tab === item.key ? 'text-rose' : ''} /> {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-[404px] p-4 sm:p-5" aria-live="polite">
        {tab === 'wall' && (
          <div className="rounded-lg border border-[#e4d8ca] bg-[#fbf6ef] p-5 text-[#1d1620]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2 font-bold">
                <span className="grid h-6 w-6 place-items-center rounded-md bg-[#b9542f] text-[0.58rem] font-bold text-white" aria-hidden="true">FF</span>
                Fern &amp; Field
              </span>
              <span className="text-[#61566a]">Wall of love</span>
            </div>
            <p className="m-0 mt-5 text-balance font-display text-[1.65rem] font-semibold leading-tight">Kind words from our studio table</p>
            <p className="m-0 mt-1.5 max-w-md text-xs leading-relaxed text-[#61566a]">Pottery classes, custom tableware and slow-made ceramics from Yogyakarta.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-md bg-[#b9542f] px-3 py-1.5 text-xs font-bold text-white">Book a class</span>
              <span className="rounded-md border border-[#d6ccba] bg-white px-3 py-1.5 text-xs font-semibold text-[#3d2a1f]">See all notes</span>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[SHOWCASE_CARDS[0], SHOWCASE_CARDS[2]].map((card, i) => (
                <figure key={card.name} className={`m-0 rounded-lg border bg-white p-3.5 ${i === 1 ? 'border-[#b9542f]/50' : 'border-[#e4d8ca]'}`}>
                  <Stars value={5} size={12} className="text-[#a26000]" />
                  <blockquote className="m-0 mt-1.5 text-[0.8rem] leading-relaxed text-[#2c2431]">“{card.quote}”</blockquote>
                  <figcaption className="mt-2.5 text-[0.72rem]"><strong className="font-bold">{card.name}</strong><span className="text-[#61566a]"> · {card.meta}</span></figcaption>
                </figure>
              ))}
            </div>
            <p className="m-0 mt-4 text-[0.68rem] text-[#61566a]">Sample wall for a fictional demo brand</p>
          </div>
        )}

        {tab === 'inbox' && (
          <div className="space-y-2.5">
            {[
              { name: 'Tiara Anggraini', meta: 'Community Manager · Baca Bareng', quote: 'Our reading club’s new site is so warm and easy to use. Members keep telling me how lovely it looks.', status: 'Pending', chip: 'chip chip-lemon' },
              { name: 'Maya Kusuma', meta: 'Founder · Bloom & Co.', quote: 'Halcyon took our half-formed idea and gave us a brand we are proud to put on everything.', status: 'Approved', chip: 'chip chip-mint' },
              { name: 'Dimas Prasetyo', meta: 'CEO · Aruna Logistics', quote: 'They rebuilt our booking site in three weeks. Enquiries are up, support tickets are down.', status: 'Approved', chip: 'chip chip-mint' },
            ].map((row, i) => (
              <div key={row.name} className={`rounded-lg border border-line bg-card p-3.5 ${i === 0 ? 'border-l-[3px] border-l-lemon' : ''}`}>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-sm font-bold">{row.name}</span>
                  <span className="text-xs text-mist">{row.meta}</span>
                  <span className={`${row.chip} ml-auto`}>{row.status}</span>
                </div>
                <p className="m-0 mt-1.5 text-[0.86rem] leading-relaxed text-mist">“{row.quote}”</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs font-semibold">
                  <span className="rounded-md border border-line-strong px-2.5 py-1">{row.status === 'Pending' ? 'Approve' : 'Unpublish'}</span>
                  <span className="rounded-md border border-line px-2.5 py-1 text-mist">Feature</span>
                  <span className="px-1.5 py-1 text-faint">Edit</span>
                </div>
              </div>
            ))}
            <p className="m-0 px-1 pt-1 text-xs text-faint">Sample notes from the demo workspace. Approve a note and it appears on your wall.</p>
          </div>
        )}

        {tab === 'analytics' && (
          <div>
            <div className="grid grid-cols-3 gap-3">
              {[['Wall views', '296'], ['Widget loads', '149'], ['Form submits', '17']].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-line bg-paper px-3 py-3">
                  <span className="block text-xs font-semibold text-mist">{label}</span>
                  <span className="mt-1 block font-display text-3xl font-semibold leading-none tabular-nums">{value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-lg border border-line p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold">Reach over the last 14 days</span>
                <span className="text-xs text-faint">Sample data</span>
              </div>
              <div className="mt-4 flex h-[150px] items-end gap-1.5" aria-hidden="true">
                {[
                  [58, 28], [74, 32], [88, 44], [70, 38], [96, 50], [82, 40], [64, 34], [72, 38], [54, 30], [60, 32], [46, 26], [40, 22], [34, 18], [26, 14],
                ].map(([wall, widget], i) => (
                  <div key={i} className="flex h-full flex-1 items-end justify-center gap-[3px]">
                    <span className="w-[42%] max-w-[14px] rounded-t-[3px] bg-rose" style={{ height: `${wall}%` }} />
                    <span className="w-[42%] max-w-[14px] rounded-t-[3px] bg-lemon" style={{ height: `${widget}%` }} />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex items-center gap-4 text-xs text-mist">
                <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-rose" aria-hidden="true" /> Wall views</span>
                <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-lemon" aria-hidden="true" /> Widget loads</span>
              </div>
            </div>
            <p className="m-0 mt-3 px-1 text-xs leading-relaxed text-faint">Aggregate counts only. No cookies, no profiles, no third-party trackers.</p>
          </div>
        )}
      </div>
    </div>
  )
}

function ThemeStudio() {
  const [theme, setTheme] = useState<ThemeKey>('editorial')
  const look = THEME_LOOKS[theme]
  const info = WALL_THEMES.find(item => item.key === theme)!

  return (
    <div className="grid gap-6 md:grid-cols-[240px_1fr] md:items-start">
      <div role="group" aria-label="Wall themes">
        {WALL_THEMES.map(item => (
          <button
            key={item.key} type="button" onClick={() => setTheme(item.key)} aria-pressed={theme === item.key}
            className={`block w-full rounded-lg border px-3.5 py-3 text-left transition-colors ${theme === item.key ? 'border-line-strong bg-paper' : 'border-transparent hover:bg-paper'}`}
          >
            <span className="flex items-center justify-between gap-2 text-sm font-bold">
              {item.label}
              {item.plan !== 'free' && <span className="text-[0.7rem] font-semibold text-faint">{PLANS[item.plan].name}</span>}
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-mist">{item.blurb}</span>
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-line p-5 transition-colors sm:p-7" style={{ background: look.bg, color: look.ink }} aria-live="polite">
        <div className="flex items-center justify-between gap-3 border-b pb-3 text-xs" style={{ borderColor: look.line, color: look.muted }}>
          <span className="font-bold" style={{ color: look.ink }}>Fern &amp; Field</span>
          <span>Wall of love</span>
        </div>
        <p className={`m-0 mt-6 max-w-sm text-balance text-2xl leading-tight ${look.serif ? 'font-serif font-semibold' : 'font-display font-semibold'}`}>
          Kind words from our studio table
        </p>
        <p className="m-0 mt-2 max-w-md text-sm leading-relaxed" style={{ color: look.muted }}>
          Pottery classes, custom tableware and slow-made ceramics from Yogyakarta.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            { name: 'Anindya Kirana', meta: 'Pottery student', quote: 'I walked in with zero art skills and left with a mug I use every morning.' },
            { name: 'Sinta Maharani', meta: 'Interior stylist', quote: 'Quietly stunning glaze colours and an impeccable finish.' },
          ].map(card => (
            <figure key={card.name} className="m-0 p-4" style={{ background: look.card, border: `1px solid ${look.line}`, borderRadius: theme === 'editorial' ? 0 : 12 }}>
              <Stars value={5} size={12} className="text-lemon" />
              <blockquote className={`m-0 mt-2 text-[0.95rem] leading-relaxed ${look.serif ? 'font-serif' : ''}`}>“{card.quote}”</blockquote>
              <figcaption className="mt-3 text-xs" style={{ color: look.muted }}><strong style={{ color: look.ink }}>{card.name}</strong> · {card.meta}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-6">
          <span className="inline-flex rounded-md px-3.5 py-2 text-sm font-bold" style={{ background: look.accent, color: look.onAccent }}>
            Book a class
          </span>
        </div>
        <p className="m-0 mt-5 text-xs" style={{ color: look.muted }}>{info.label} theme preview with sample notes and a sample accent colour.</p>
      </div>
    </div>
  )
}

function LegalLink({ href, children }: { href: string; children: string }) {
  return <a href={href} className="text-mist no-underline hover:text-cream">{children}</a>
}

export function Landing() {
  const [demoBusy, setDemoBusy] = useState(false)
  const [demoError, setDemoError] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [menuOpen, setMenuOpen] = useState(false)

  const NAV_LINKS: [string, string][] = [['Product', '#product'], ['How it works', '#how'], ['Themes', '#themes'], ['Live demo', '#live'], ['Pricing', '#pricing'], ['FAQ', '#faq']]

  const tryDemo = async () => {
    if (demoBusy) return
    setDemoError('')
    setDemoBusy(true)
    const result = await attempt(startDemo())
    if (!result.ok) { setDemoBusy(false); setDemoError(result.error); return }
    go('/app')
  }

  return (
    <div className="stage-bg min-h-screen overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:border focus:border-cream focus:bg-card focus:px-4 focus:py-2 focus:font-bold focus:text-cream">Skip to content</a>

      <div className="border-b border-line bg-paper-2 px-4 py-2 text-center text-[0.82rem] text-mist">
        Public beta: every workspace gets <strong className="font-bold text-cream">Pro features free</strong> while we finish billing. No card needed.{' '}
        <a href="#pricing" className="font-bold text-rose underline underline-offset-2 hover:text-cream">Compare plans</a>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-card/95">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3 sm:px-8">
          <a href="/" className="no-underline" style={{ color: 'inherit' }} aria-label="Raveproof home"><Logo className="text-[1.08rem]" /></a>
          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV_LINKS.map(([label, href]) => (
              <a key={href} href={href} className="rounded-md px-3 py-2 text-sm font-semibold text-mist no-underline hover:bg-paper-2 hover:text-cream">{label}</a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <a href="/login" className="rounded-md px-3 py-2 text-sm font-semibold text-mist no-underline hover:bg-paper-2 hover:text-cream">Sign in</a>
            <a href="/register" className="btn btn-primary btn-sm">Start free</a>
            <button
              type="button" onClick={() => setMenuOpen(open => !open)} aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="grid h-10 w-10 place-items-center rounded-md text-mist hover:bg-paper-2 hover:text-cream lg:hidden"
            >
              <Icon name={menuOpen ? 'x' : 'menu'} size={20} />
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-menu" aria-label="Mobile" className="border-t border-line px-5 py-2 lg:hidden">
            <ul className="m-0 grid list-none grid-cols-2 gap-1 p-0">
              {NAV_LINKS.map(([label, href]) => (
                <li key={href}><a href={href} onClick={() => setMenuOpen(false)} className="block rounded-md px-3 py-2.5 text-sm font-semibold text-mist no-underline hover:bg-paper-2 hover:text-cream">{label}</a></li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main id="main">
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:gap-14 lg:pb-20 lg:pt-16">
            <div className="min-w-0">
              <p className="eyebrow m-0">Testimonial software for small teams</p>
              <h1 className="m-0 mt-3 max-w-[15ch] text-balance font-display text-[2.7rem] font-semibold leading-[1.02] sm:text-[3.8rem] lg:text-[4.2rem]">
                Happy customers say it best. <em className="text-rose">Make sure everyone hears it.</em>
              </h1>
              <p className="m-0 mt-6 max-w-xl text-pretty text-[1.08rem] leading-relaxed text-mist">
                Raveproof gives you one link to collect testimonials, one inbox to curate them, and a wall of love you can
                embed on any website with a single line of code.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a href="/register" className="btn btn-primary btn-lg">Start free, no card needed</a>
                <a href="/w/fern-and-field" className="btn btn-outline btn-lg">See a live wall of love</a>
              </div>
              <div className="mt-4">
                <button type="button" onClick={tryDemo} disabled={demoBusy} className="rounded-md bg-transparent p-0 text-sm font-semibold text-mist underline decoration-line-strong underline-offset-4 hover:text-cream">
                  {demoBusy ? 'Setting up your demo workspace…' : 'Or open a loaded demo workspace'}
                </button>
              </div>
              {demoError && <p role="alert" className="mt-3 text-sm font-semibold text-rose">{demoError}</p>}

              <ul className="m-0 mt-8 grid max-w-lg list-none grid-cols-2 gap-x-6 gap-y-2.5 p-0 text-sm text-mist" aria-label="Highlights">
                {['Free plan, no card', 'One-line embed', 'CSV + JSON export', 'No trackers or cookies'].map(item => (
                  <li key={item} className="flex items-center gap-2"><Icon name="check" size={15} className="flex-none text-mint" /> {item}</li>
                ))}
              </ul>
            </div>

            <div className="min-w-0">
              <ProductPreview />
              <p className="m-0 mt-3 text-xs leading-relaxed text-faint">
                Switch tabs to see the three screens that make up Raveproof. Sample notes come from our fictional demo brands.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-card" aria-labelledby="quotes-title">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
              <h2 id="quotes-title" className="m-0 max-w-2xl text-balance font-display text-3xl font-semibold leading-tight sm:text-4xl">
                Your best reviews should not stay buried in DMs and screenshots.
              </h2>
              <p className="m-0 max-w-xs text-sm leading-relaxed text-faint">Sample notes from our fictional demo brands, Fern &amp; Field and Halcyon Studio.</p>
            </div>

            <div className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
              <figure className="m-0 md:col-span-2">
                <div className="border-t-2 border-cream pt-5">
                  <Stars value={5} size={14} className="text-lemon" />
                  <blockquote className="m-0 mt-3 max-w-2xl text-balance font-display text-[1.55rem] leading-snug sm:text-[1.85rem]">
                    “{SHOWCASE_CARDS[1].quote}”
                  </blockquote>
                  <figcaption className="mt-4 text-sm text-mist"><strong className="font-bold text-cream">{SHOWCASE_CARDS[1].name}</strong> · {SHOWCASE_CARDS[1].meta}</figcaption>
                </div>
              </figure>
              <div className="grid gap-6">
                {[SHOWCASE_CARDS[3], SHOWCASE_CARDS[4]].map(card => (
                  <figure key={card.name} className="m-0 border-t border-line pt-4">
                    <blockquote className="m-0 text-pretty text-[0.95rem] leading-relaxed text-mist">“{card.quote}”</blockquote>
                    <figcaption className="mt-3 text-sm"><strong className="font-bold">{card.name}</strong><span className="text-mist"> · {card.meta}</span></figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="product" className="scroll-mt-20 border-y border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
              <div>
                <p className="eyebrow m-0">How Raveproof works</p>
                <h2 className="m-0 mt-3 text-balance font-display text-4xl font-semibold leading-tight sm:text-5xl">From happy customer to homepage proof in four steps.</h2>
                <p className="m-0 mt-4 max-w-md text-pretty text-[1.02rem] leading-relaxed text-mist">
                  You do not need a developer to get proof live. You need a link, a minute of moderation and one copy-paste. Every wall also gets a hosted page, so you can share it before you touch your site.
                </p>
                <a href="/register" className="btn btn-primary mt-7">Start free, no card needed</a>
              </div>

              <ol className="m-0 grid list-none gap-x-8 gap-y-10 p-0 sm:grid-cols-2">
                {STEPS.map(step => (
                  <li key={step.n} className="border-t border-line pt-5">
                    <span className="font-mono text-sm font-bold text-rose">{step.n}</span>
                    <h3 className="m-0 mt-2 font-display text-2xl font-semibold">{step.title}</h3>
                    <p className="m-0 mt-2.5 text-[0.94rem] leading-relaxed text-mist">{step.body}</p>

                    {step.visual === 'form' && (
                      <div className="mt-5 rounded-lg border border-line bg-card p-4">
                        <Stars value={5} size={14} className="text-lemon" />
                        <p className="m-0 mt-2 text-sm leading-snug text-mist">“The process felt calm, clear and one step ahead of us.”</p>
                        <div className="mt-3 flex gap-2">
                          <span className="h-8 flex-1 rounded-md border border-line-strong bg-card px-2.5 py-1.5 text-xs text-faint">Your name</span>
                          <span className="h-8 flex-[1.4] rounded-md bg-rose px-2.5 py-1.5 text-center text-xs font-bold text-white">Send note</span>
                        </div>
                      </div>
                    )}
                    {step.visual === 'inbox' && (
                      <ul className="m-0 mt-5 list-none space-y-2 p-0">
                        <li className="flex items-center gap-2 rounded-md border border-line bg-card px-3 py-2 text-xs"><span className="h-2 w-2 flex-none rounded-sm bg-lemon" aria-hidden="true" /><span className="truncate font-semibold">New note from Tiara Anggraini</span><span className="ml-auto flex-none font-semibold text-lemon">Pending</span></li>
                        <li className="flex items-center gap-2 rounded-md border border-line bg-card px-3 py-2 text-xs text-mist"><span className="h-2 w-2 flex-none rounded-sm bg-mint" aria-hidden="true" /><span className="truncate">Note from Maya Kusuma</span><span className="ml-auto flex-none font-semibold text-mint">Approved</span></li>
                      </ul>
                    )}
                    {step.visual === 'wall' && (
                      <div className="mt-5 rounded-lg border border-line bg-card p-4">
                        <p className="m-0 text-xs font-semibold text-faint">Wall of love</p>
                        <p className="m-0 mt-1 font-display text-xl font-semibold leading-tight">Brands that bloomed with us</p>
                        <div className="mt-4 flex gap-2">
                          <span className="rounded-md bg-rose px-3 py-1.5 text-xs font-bold text-white">Start a project</span>
                          <span className="rounded-md border border-line px-3 py-1.5 text-xs font-semibold text-mist">See all notes</span>
                        </div>
                      </div>
                    )}
                    {step.visual === 'code' && (
                      <pre className="code-block m-0 mt-5 overflow-x-auto p-3.5 text-[0.7rem] leading-relaxed">{'<div data-raveproof="your-wall-slug"></div>\n<script src="/embed.js" async></script>'}</pre>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="themes" className="scroll-mt-20 bg-card">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
              <div>
                <p className="eyebrow m-0">Wall themes</p>
                <h2 className="m-0 mt-3 text-balance font-display text-4xl font-semibold leading-tight sm:text-5xl">Pick a mood that matches your brand.</h2>
                <p className="m-0 mt-4 max-w-md text-[0.98rem] leading-relaxed text-mist">
                  From warm Daylight to editorial serif pull-quotes, deep Midnight and the peachy Sunset treatment. Every wall takes your own accent colour, logo and call-to-action.
                </p>
                <ul className="m-0 mt-6 list-none space-y-2 p-0 text-sm text-mist">
                  <li className="flex items-start gap-2"><Icon name="check" size={16} className="mt-0.5 flex-none text-mint" /> Free on every plan: Daylight</li>
                  <li className="flex items-start gap-2"><Icon name="check" size={16} className="mt-0.5 flex-none text-mint" /> Pro adds Midnight and Editorial</li>
                  <li className="flex items-start gap-2"><Icon name="check" size={16} className="mt-0.5 flex-none text-mint" /> Agency adds Sunset</li>
                  <li className="flex items-start gap-2"><Icon name="check" size={16} className="mt-0.5 flex-none text-mint" /> Beta workspaces have Pro themes unlocked free</li>
                </ul>
              </div>
              <ThemeStudio />
            </div>
          </div>
        </section>

        <section className="border-y border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <p className="eyebrow m-0">One-line embed</p>
                <h2 className="m-0 mt-3 text-balance font-display text-4xl font-semibold leading-tight sm:text-5xl">Lives inside your own pages.</h2>
                <p className="m-0 mt-4 max-w-md text-[1rem] leading-relaxed text-mist">
                  No iframe box, no styles bleeding in. The widget renders in its own Shadow DOM and follows the wall&rsquo;s theme and accent. Paste the snippet once and new approved notes appear automatically.
                </p>
                <ul className="m-0 mt-6 max-w-md list-none space-y-2.5 p-0 text-sm text-mist">
                  {[
                    ['Hosted pages', 'Every wall and form gets a shareable link with SEO title and description tags.'],
                    ['Works anywhere', 'Webflow, Framer, WordPress, Carrd or plain HTML. No build step.'],
                    ['Your data stays yours', 'Export testimonials as CSV or JSON any time. Delete a workspace on demand.'],
                  ].map(([title, body]) => (
                    <li key={title} className="flex items-start gap-2.5">
                      <Icon name="check" size={16} className="mt-0.5 flex-none text-mint" />
                      <span><strong className="font-bold text-cream">{title}.</strong> {body}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="self-start">
                <div className="overflow-hidden rounded-xl border border-line bg-card">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper px-4 py-2.5">
                    <span className="font-mono text-xs text-mist">embed.html</span>
                    <CopyButton text={SNIPPET} label="Copy snippet" onCopied={() => {}} className="btn btn-outline btn-sm" />
                  </div>
                  <pre className="m-0 overflow-x-auto bg-[#1c1917] p-4 text-[0.76rem] leading-relaxed text-[#f5f0e6]"><code>{SNIPPET}</code></pre>
                </div>
                <p className="m-0 mt-3 text-xs leading-relaxed text-faint">Works on any site that allows a script tag. The widget renders in a Shadow DOM, so your page styles stay untouched.</p>
              </div>
            </div>

            <hr className="rule my-12" />

            <div className="grid gap-x-12 gap-y-8 md:grid-cols-3">
              {[
                { icon: 'shield' as const, title: 'You decide what goes public.', body: 'Notes start as pending. Approve, hide, feature at the top, or edit a typo. The public wall only ever shows approved notes.' },
                { icon: 'playFill' as const, title: 'Hear it in their own voice.', body: 'Customers can attach a YouTube or Vimeo link to their note. Approved videos get a clear Watch button on cards and in embeds.' },
                { icon: 'chart' as const, title: 'Analytics without cookies.', body: 'Wall views, widget loads, button clicks, form views and submissions roll into 14-day charts with a conversion rate. Aggregate counts only.' },
                { icon: 'users' as const, title: 'One wall per client.', body: 'Run separate forms and walls for every brand you work with, each with its own accent, link and embed snippet. Agency raises every limit.' },
                { icon: 'inbox' as const, title: 'Every note in one place.', body: 'Search, filter by status, tag notes, and keep the featured ones at the top of every wall. Hidden notes stay in your inbox.' },
                { icon: 'lock' as const, title: 'Privacy by default.', body: 'No cookies or third-party trackers on public walls and embeds. Aggregate counters are stored per workspace per UTC day.' },
              ].map(item => (
                <div key={item.title} className="border-t border-line pt-4">
                  <h3 className="m-0 flex items-center gap-2 font-display text-xl font-semibold">
                    <Icon name={item.icon} size={18} className="flex-none text-rose" /> {item.title}
                  </h3>
                  <p className="m-0 mt-2 text-[0.94rem] leading-relaxed text-mist">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="live" className="scroll-mt-20 bg-card">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <div className="grid gap-6 md:grid-cols-[1.2fr_.8fr] md:items-end">
              <div>
                <p className="eyebrow m-0">Live demo</p>
                <h2 className="m-0 mt-3 max-w-2xl text-balance font-display text-4xl font-semibold leading-tight sm:text-5xl">Do not take our word for it. That is the whole point.</h2>
              </div>
              <p className="m-0 max-w-sm text-sm leading-relaxed text-mist">Three working pages powered by the same Raveproof app, all using a fictional demo brand so you can see the real thing without fake customer claims.</p>
            </div>

            <div className="mt-12 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
              <a href="/w/fern-and-field" className="group flex flex-col overflow-hidden rounded-xl border border-line bg-paper no-underline transition-colors hover:border-line-strong" style={{ color: 'inherit' }}>
                <div className="flex-1 border-b border-line bg-[#fbf6ef] p-5 text-[#1d1620] sm:p-7">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 font-bold">
                      <span className="grid h-6 w-6 place-items-center rounded-md bg-[#b9542f] text-[0.58rem] font-bold text-white" aria-hidden="true">FF</span>
                      Fern &amp; Field
                    </span>
                    <span className="text-[#61566a]">Wall of love</span>
                  </div>
                  <p className="m-0 mt-6 text-balance font-display text-2xl font-semibold leading-tight sm:text-3xl">Kind words from our studio table</p>
                  <p className="m-0 mt-2 max-w-md text-sm leading-relaxed text-[#61566a]">Pottery classes, custom tableware and slow-made ceramics from Yogyakarta.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-md bg-[#b9542f] px-3 py-1.5 text-xs font-bold text-white">Book a pottery class</span>
                    <span className="rounded-md border border-[#d6ccba] bg-white px-3 py-1.5 text-xs font-semibold text-[#3d2a1f]">Visit website</span>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {[SHOWCASE_CARDS[0], SHOWCASE_CARDS[4]].map((card, i) => (
                      <figure key={card.name} className={`m-0 rounded-lg border bg-white p-3.5 ${i === 0 ? 'border-[#b9542f]/50' : 'border-[#e4d8ca]'}`}>
                        <Stars value={5} size={12} className="text-[#a26000]" />
                        <blockquote className="m-0 mt-1.5 text-[0.78rem] leading-relaxed text-[#2c2431]">“{card.quote}”</blockquote>
                        <figcaption className="mt-2.5 text-[0.7rem]"><strong className="font-bold">{card.name}</strong><span className="text-[#61566a]"> · {card.meta}</span></figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-7">
                  <span>
                    <span className="block text-xs font-semibold text-rose">Hosted wall</span>
                    <span className="mt-0.5 block font-mono text-sm text-mist">/w/fern-and-field</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-cream">Open the wall <Icon name="arrowUpRight" size={15} /></span>
                </div>
              </a>

              <div className="grid gap-5">
                <a href="/c/fern-and-field-story" className="group flex flex-col overflow-hidden rounded-xl border border-line bg-paper no-underline transition-colors hover:border-line-strong" style={{ color: 'inherit' }}>
                  <div className="flex-1 border-b border-line bg-[#fbf6ef] p-5 text-[#1d1620]">
                    <p className="m-0 text-xs font-bold text-[#b9542f]">Share your Fern &amp; Field story</p>
                    <p className="m-0 mt-2 max-w-xs font-serif text-lg font-semibold leading-snug">What did you love about your class or order?</p>
                    <div className="mt-3 flex items-center justify-center gap-1 text-[#a26000]" aria-hidden="true">{[1, 2, 3, 4, 5].map(n => <Icon key={n} name="star" size={14} />)}</div>
                    <div className="mt-3 h-9 rounded-md border border-[#d6ccba] bg-white px-3 py-2 text-xs text-[#7a7062]">What did you love? What changed for you?</div>
                    <span className="mt-2.5 inline-block rounded-md bg-[#b9542f] px-4 py-1.5 text-xs font-bold text-white">Send my testimonial</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <span>
                      <span className="block text-xs font-semibold text-grape">Public form</span>
                      <span className="mt-0.5 block font-mono text-xs text-mist">/c/fern-and-field-story</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-cream">Try the form <Icon name="arrowUpRight" size={14} /></span>
                  </div>
                </a>

                <a href="/embed-demo" className="group flex flex-col overflow-hidden rounded-xl border border-line bg-paper no-underline transition-colors hover:border-line-strong" style={{ color: 'inherit' }}>
                  <div className="flex-1 border-b border-line bg-[#f2d3b8] p-5 text-[#2a1c15]">
                    <span className="inline-block rounded-md bg-white px-2.5 py-1 text-[0.68rem] font-bold text-[#7a3f22]">Demo storefront</span>
                    <p className="m-0 mt-2 max-w-[18ch] font-serif text-lg font-semibold leading-tight">Slow-made ceramics for everyday rituals.</p>
                    <div className="mt-3 rounded-md bg-[#1c1917] px-3 py-2 font-mono text-[0.64rem] leading-relaxed text-[#f5f0e6]">&lt;div data-raveproof=&quot;fern-and-field&quot;&gt;&lt;/div&gt;</div>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <span>
                      <span className="block text-xs font-semibold text-mint">Live embed</span>
                      <span className="mt-0.5 block font-mono text-xs text-mist">/embed-demo</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-cream">See the embed <Icon name="arrowUpRight" size={14} /></span>
                  </div>
                </a>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-xl border border-line bg-paper p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <h3 className="m-0 font-display text-2xl font-semibold">Want to try the dashboard too?</h3>
                <p className="m-0 mt-1.5 max-w-xl text-[0.95rem] leading-relaxed text-mist">The demo workspace loads Halcyon Studio with 16 notes (3 waiting in the inbox), 2 walls, 2 forms and two weeks of analytics. It is a scratchpad: approve, edit and delete freely. Expires in 48 hours.</p>
                {demoError && <p role="alert" className="mt-3 text-sm font-semibold text-rose">{demoError}</p>}
              </div>
              <button type="button" onClick={tryDemo} disabled={demoBusy} className="btn btn-primary btn-lg flex-none">
                {demoBusy ? 'Setting it up…' : 'Open the demo workspace'}
              </button>
            </div>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-20 border-y border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow m-0">Pricing</p>
              <h2 className="m-0 mt-3 text-balance font-display text-4xl font-semibold leading-tight sm:text-5xl">Start free. Upgrade only when the proof is working.</h2>
              <p className="m-0 mt-4 text-sm leading-relaxed text-mist">
                <strong className="font-bold text-lemon">Public beta:</strong> billing is not open yet, so every workspace gets Pro features unlocked free right now (5 walls, 5 forms, 250 testimonials, video links, 3 themes, branding removed). Prices below are what we plan to charge when billing opens. Join the waitlist inside your workspace and we will email you first.
              </p>
            </div>

            <div className="mt-10 overflow-x-auto rounded-xl border border-line bg-card">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <caption className="sr-only">Comparison of the Free, Pro and Agency plans</caption>
                <thead>
                  <tr className="border-b border-line bg-paper">
                    <th scope="col" className="px-5 py-4 font-semibold text-mist">Plan</th>
                    {PRICING_ORDER.map(key => (
                      <th key={key} scope="col" className={`px-5 py-4 ${key === 'pro' ? 'bg-paper-2/60' : ''}`}>
                        <span className="block font-display text-xl font-semibold">{PLANS[key].name}</span>
                        <span className="mt-1 block text-sm font-normal text-mist">{PLANS[key].blurb}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-line">
                    <th scope="row" className="px-5 py-3.5 font-semibold">Price per month</th>
                    {PRICING_ORDER.map(key => (
                      <td key={key} className={`px-5 py-3.5 align-baseline ${key === 'pro' ? 'bg-paper-2/60' : ''}`}>
                        <span className="font-display text-2xl font-semibold">${PLANS[key].price}</span>
                        <span className="block text-xs text-faint">{key === 'free' ? 'No card, no trial clock.' : 'Billed monthly when billing opens.'}</span>
                      </td>
                    ))}
                  </tr>
                  {PLAN_ROWS.map(row => (
                    <tr key={row.label} className="border-b border-line last:border-0">
                      <th scope="row" className="px-5 py-3.5 font-semibold">{row.label}</th>
                      {PRICING_ORDER.map(key => <td key={key} className={`px-5 py-3.5 text-mist ${key === 'pro' ? 'bg-paper-2/60' : ''}`}>{row.value(key)}</td>)}
                    </tr>
                  ))}
                  <tr>
                    <td className="px-5 py-5" />
                    {PRICING_ORDER.map(key => (
                      <td key={key} className={`px-5 py-5 ${key === 'pro' ? 'bg-paper-2/60' : ''}`}>
                        <a href="/register" className={`btn w-full ${key === 'pro' ? 'btn-primary' : 'btn-outline'}`}>
                          {key === 'agency' ? 'Start free, then join waitlist' : key === 'pro' ? 'Start free with Pro unlocked' : 'Start free'}
                        </a>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="m-0 mt-5 text-center text-xs leading-relaxed text-faint">Prices in USD. No transaction fees, no per-seat charges, no lock-in. Export your testimonials any time.</p>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 bg-card">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-[.75fr_1.25fr] lg:gap-16">
              <div>
                <p className="eyebrow m-0">FAQ</p>
                <h2 className="m-0 mt-3 text-balance font-display text-4xl font-semibold leading-tight sm:text-5xl">Questions people ask before signing up.</h2>
                <p className="m-0 mt-4 max-w-sm text-sm leading-relaxed text-mist">
                  Something not answered here? Open an issue on the GitHub repository and we will get back to you.
                </p>
                <a href="https://github.com/AZWALUWU/raveproof/issues" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-cream no-underline hover:text-rose">
                  Ask on GitHub <Icon name="arrowUpRight" size={14} />
                </a>
              </div>

              <div className="border-t border-line">
                {FAQ.map((item, i) => {
                  const open = openFaq === i
                  return (
                    <div key={item.q} className="border-b border-line">
                      <h3 className="m-0">
                        <button
                          type="button" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} aria-controls={`faq-panel-${i}`}
                          className="flex w-full items-center justify-between gap-4 bg-transparent py-5 text-left font-display text-[1.12rem] font-semibold text-cream"
                        >
                          {item.q}
                          <span className={`flex-none text-mist transition-transform ${open ? 'rotate-45' : ''}`} aria-hidden="true"><Icon name="plus" size={16} /></span>
                        </button>
                      </h3>
                      <p id={`faq-panel-${i}`} hidden={!open} className="m-0 max-w-2xl pb-5 pr-8 text-[0.95rem] leading-relaxed text-mist">{item.a}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <div className="rounded-xl bg-paper-2 px-6 py-12 sm:px-12 sm:py-16">
              <div className="max-w-2xl">
                <h2 className="m-0 text-balance font-display text-4xl font-semibold leading-[1.05] sm:text-[3rem]">
                  You already have happy customers. <em className="text-rose">Give them a stage.</em>
                </h2>
                <p className="m-0 mt-5 max-w-xl text-pretty text-[1.05rem] leading-relaxed text-mist">
                  Create your free workspace, send your first form link today, and publish a wall of love you will be proud to link to.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a href="/register" className="btn btn-primary btn-lg">Start free, no card needed</a>
                  <button type="button" onClick={tryDemo} disabled={demoBusy} className="btn btn-outline btn-lg">{demoBusy ? 'Setting it up…' : 'Try the demo workspace'}</button>
                </div>
                {demoError && <p role="alert" className="mt-4 text-sm font-semibold text-rose">{demoError}</p>}
                <ul className="m-0 mt-7 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-sm text-mist">
                  {['Free plan, no card', 'Live in 5 minutes', 'Export any time'].map(item => (
                    <li key={item} className="flex items-center gap-2"><Icon name="check" size={15} className="flex-none text-mint" /> {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-card">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div className="max-w-sm">
              <Logo className="text-[1.08rem]" />
              <p className="m-0 mt-4 text-sm leading-relaxed text-mist">Collect testimonials with a link, curate them in one inbox, and turn them into a wall of love you can embed anywhere.</p>
              <p className="m-0 mt-4 text-xs leading-relaxed text-faint">Raveproof is in public beta. Sample testimonials across this site come from fictional demo brands (Fern &amp; Field, Halcyon Studio) and are labelled as samples. We would rather show you an honest demo than invent customers we do not have.</p>
            </div>
            <nav aria-label="Product links">
              <h2 className="m-0 text-sm font-bold">Product</h2>
              <ul className="m-0 mt-3 list-none space-y-2 p-0 text-sm">
                {[['Live wall demo', '/w/fern-and-field'], ['Public form demo', '/c/fern-and-field-story'], ['Embed demo', '/embed-demo'], ['Pricing', '#pricing'], ['Sign in', '/login'], ['Start free', '/register']].map(([label, href]) => (
                  <li key={label}><a href={href} className="text-mist no-underline hover:text-cream">{label}</a></li>
                ))}
              </ul>
            </nav>
            <div>
              <h2 className="m-0 text-sm font-bold">Project</h2>
              <ul className="m-0 mt-3 list-none space-y-2 p-0 text-sm text-mist">
                <li><a href="https://github.com/AZWALUWU/raveproof" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-mist no-underline hover:text-cream">Source on GitHub <Icon name="arrowUpRight" size={13} /></a></li>
                <li>Built by Azwa Luwu</li>
                <li>Public beta, Dec 2026</li>
                <li>Cloudflare Workers + D1</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
            <p className="m-0">© 2026 Raveproof. Built for genuine testimonials only, no fake or AI-invented reviews.</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <LegalLink href="/privacy">Privacy</LegalLink>
              <LegalLink href="/terms">Terms</LegalLink>
              <span>Collect, curate, publish.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
