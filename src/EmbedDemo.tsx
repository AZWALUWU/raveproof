import { useEffect, useState } from 'react'
import { Icon } from './icons'

const SNIPPET = `<div data-raveproof="fern-and-field"></div>\n<script src="ORIGIN/embed.js" async></script>`

export function EmbedDemo({ navigate }: { navigate: (to: string) => void }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const previous = document.title
    document.title = 'Fern & Field — Demo storefront with a live Raveproof embed'
    document.querySelectorAll('script[data-raveproof-embed]').forEach(node => node.remove())
    const script = document.createElement('script')
    script.src = '/embed.js'
    script.async = true
    script.dataset.raveproofEmbed = '1'
    document.body.appendChild(script)
    return () => {
      script.remove()
      document.title = previous
    }
  }, [])

  const origin = window.location.origin
  const snippet = SNIPPET.replace('ORIGIN', origin)

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fbf6ee] font-sans text-[#2a1c15]" style={{ colorScheme: 'light' }}>
      <div className="bg-[#2a1c15] px-4 py-2 text-center text-xs font-medium text-[#f7e9da] sm:text-[0.78rem]">
        Demo storefront · A fictional ceramics studio showing a live Raveproof widget embedded with one line of code.{' '}
        <button type="button" onClick={() => navigate('/')} className="font-bold text-[#ffc79c] underline underline-offset-2 hover:text-white">Back to Raveproof</button>
      </div>

      <header className="sticky top-0 z-20 border-b border-[#ead9c6]/80 bg-[#fbf6ee]/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3.5 sm:px-8">
          <a href="#top" className="inline-flex items-center gap-2.5 no-underline" style={{ color: 'inherit' }}>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#b9542f] text-[#fff3e4]"><Icon name="globe" size={18} /></span>
            <span className="font-serif text-xl font-semibold tracking-tight">Fern &amp; Field</span>
          </a>
          <nav className="ml-auto hidden items-center gap-6 text-sm font-medium text-[#6a5446] sm:flex" aria-label="Demo storefront">
            <a href="#story" className="no-underline hover:text-[#2a1c15]" style={{ color: 'inherit' }}>Studio</a>
            <a href="#reviews" className="no-underline hover:text-[#2a1c15]" style={{ color: 'inherit' }}>Reviews</a>
            <a href="#embed" className="no-underline hover:text-[#2a1c15]" style={{ color: 'inherit' }}>The embed</a>
          </nav>
          <a href="/w/fern-and-field" target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#e2ceb9] bg-white/70 px-3.5 py-2 text-xs font-bold text-[#5a4032] no-underline hover:bg-white sm:ml-0">
            Open hosted wall <Icon name="arrowUpRight" size={13} />
          </a>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-12 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:pb-20 lg:pt-16">
          <div className="min-w-0">
            <p className="eyebrow m-0" style={{ color: '#b9542f' }}>Pottery studio · Yogyakarta</p>
            <h1 className="m-0 mt-4 text-balance font-serif text-[2.7rem] font-semibold leading-[1.02] tracking-[-0.025em] sm:text-[3.6rem]">
              Slow-made ceramics for everyday rituals.
            </h1>
            <p className="m-0 mt-5 max-w-lg text-pretty text-[1.05rem] leading-relaxed text-[#6a5446]">
              Hand-thrown cups, plates and planters made in small batches. Join a wheel-throwing class, or bring home
              tableware with fingerprints in it.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#reviews" className="btn min-h-[50px] rounded-full px-6 font-bold text-white shadow-[0_16px_30px_-16px_rgba(185,84,47,0.8)]" style={{ background: '#b9542f' }}>
                Read what students say <Icon name="arrowRight" size={17} />
              </a>
              <a href="#embed" className="btn min-h-[50px] rounded-full border border-[#e2ceb9] bg-white/70 px-6 font-semibold text-[#3d2a1f] hover:bg-white" style={{ color: '#3d2a1f' }}>
                See how it&rsquo;s embedded
              </a>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-[#ead9c6] pt-6 text-sm">
              <div><dt className="font-bold text-[#2a1c15]">Small batch</dt><dd className="m-0 mt-1 text-[#7a6455]">Thrown by hand</dd></div>
              <div><dt className="font-bold text-[#2a1c15]">All levels</dt><dd className="m-0 mt-1 text-[#7a6455]">No experience needed</dd></div>
              <div><dt className="font-bold text-[#2a1c15]">Studio dog</dt><dd className="m-0 mt-1 text-[#7a6455]">Free greeter</dd></div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[36px] shadow-[0_40px_80px_-40px_rgba(90,45,20,0.55)]" style={{ background: 'linear-gradient(160deg, #f6cda9 0%, #eda26f 48%, #d77a49 100%)' }}>
              <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-[#ffe6c4]/70 blur-[2px]" />
              <div className="absolute bottom-0 left-1/2 h-[64%] w-[42%] -translate-x-1/2 rounded-t-[999px] rounded-b-[28px] shadow-[inset_-18px_0_30px_rgba(0,0,0,0.18),inset_14px_0_24px_rgba(255,220,180,0.25)]" style={{ background: 'linear-gradient(100deg, #c15e34, #8f3c20)' }}>
                <div className="mx-auto mt-[-10px] h-4 w-[58%] rounded-full bg-[#6f2d17]/80" />
                <div className="mx-auto mt-8 h-2 w-[62%] rounded-full bg-[#f4b27f]/35" />
                <div className="mx-auto mt-3 h-2 w-[46%] rounded-full bg-[#f4b27f]/25" />
              </div>
              <div className="absolute bottom-[6%] left-[12%] h-[22%] w-[30%] rounded-b-[999px] rounded-t-[14%] shadow-[inset_-10px_-8px_20px_rgba(0,0,0,0.22)]" style={{ background: 'linear-gradient(120deg, #f0c9a5, #c88e63)' }} />
              <div className="absolute bottom-[9%] right-[10%] h-[14%] w-[20%] rounded-full shadow-[inset_-8px_-6px_16px_rgba(0,0,0,0.25)]" style={{ background: 'linear-gradient(120deg, #5d7a63, #3c5644)' }} />
              <div className="absolute left-5 top-5 rounded-full bg-white/80 px-3 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-[#7a3f22] backdrop-blur">
                Studio · Est. 2019
              </div>
            </div>
            <div className="absolute -bottom-5 -left-3 hidden w-[228px] rounded-2xl border border-[#ead9c6] bg-white p-4 shadow-[0_24px_50px_-24px_rgba(70,35,15,0.5)] sm:block">
              <div className="flex items-center gap-1 text-[#ef9d12]" aria-hidden="true">
                {[1, 2, 3, 4, 5].map(n => <Icon key={n} name="star" size={14} />)}
              </div>
              <p className="m-0 mt-2 font-serif text-[0.98rem] leading-snug text-[#2a1c15]">“Best screen-free Sunday I&rsquo;ve had in years.”</p>
              <p className="m-0 mt-2 text-xs font-semibold text-[#8a7464]">Bimo A. · Pottery student</p>
            </div>
          </div>
        </section>

        <section id="story" className="border-y border-[#ead9c6] bg-[#fffaf3]">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-3 sm:px-8">
            {[
              { n: '01', t: 'Throw on the wheel', d: 'A patient teacher, a lump of clay and two hours that fly by. Leave with a mug, a bowl or a very wonky vase.' },
              { n: '02', t: 'Glaze and fire', d: 'We trim, glaze and fire your pieces in our studio kiln. They are ready for pickup in about two weeks.' },
              { n: '03', t: 'Live with them daily', d: 'Every piece is food-safe and made to be used. Not a shelf trophy — your new favourite morning cup.' },
            ].map(step => (
              <div key={step.n}>
                <span className="font-mono text-xs font-bold" style={{ color: '#b9542f' }}>{step.n}</span>
                <h2 className="m-0 mt-2 font-serif text-2xl font-semibold tracking-tight">{step.t}</h2>
                <p className="m-0 mt-2 text-[0.96rem] leading-relaxed text-[#6a5446]">{step.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="reviews" className="relative bg-[#fbf6ee] px-5 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div data-raveproof="fern-and-field" />
          </div>
        </section>

        <section id="embed" className="border-t border-[#ead9c6] bg-[#2a1c15] px-5 py-14 text-[#f7e9da] sm:px-8">
          <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="eyebrow m-0" style={{ color: '#ffb37f' }}>The one-line embed</p>
              <h2 className="m-0 mt-3 text-balance font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                This widget lives inside a regular web page.
              </h2>
              <p className="m-0 mt-4 max-w-lg text-[0.98rem] leading-relaxed text-[#d3bfae]">
                No iframe, no build step, no layout shift. The widget renders in its own Shadow DOM, follows the wall&rsquo;s
                theme and accent colour, and reports views, widget loads and button clicks back to your analytics.
              </p>
            </div>
            <div className="min-w-0 rounded-2xl border border-white/10 bg-black/30 p-4 font-mono text-[0.82rem] leading-relaxed text-[#f2dcc8] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-[0.7rem] uppercase tracking-[0.16em] text-[#b99e8a]">index.html</span>
                <button type="button" onClick={copySnippet} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#f7e9da] hover:bg-white/10">
                  <Icon name={copied ? 'check' : 'copy'} size={13} /> {copied ? 'Copied' : 'Copy snippet'}
                </button>
              </div>
              <pre className="m-0 overflow-x-auto whitespace-pre-wrap break-words text-[0.78rem] sm:text-[0.82rem]"><code>{snippet}</code></pre>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#2a1c15] px-5 pb-8 text-[#b99e8a] sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 border-t border-white/10 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0">Fern &amp; Field is a fictional demo brand. Testimonials shown are sample content for the Raveproof showcase.</p>
          <p className="m-0">
            <button type="button" onClick={() => navigate('/')} className="font-semibold text-[#f7e9da] underline underline-offset-2 hover:text-white">Raveproof</button>
            {' · '}
            <button type="button" onClick={() => navigate('/w/fern-and-field')} className="font-semibold text-[#f7e9da] underline underline-offset-2 hover:text-white">Hosted wall</button>
          </p>
        </div>
      </footer>
    </div>
  )
}
