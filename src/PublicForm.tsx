import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import { api, attempt, json, type PublicFormData } from './api'
import { Icon, Logo } from './icons'
import { bestTextOn, safeAccent, useWallTitle } from './WallView'

type Stage = { status: 'loading' } | { status: 'error'; error: string } | { status: 'ready' } | { status: 'done'; thankYou: string }

export function PublicForm({ slug }: { slug: string }) {
  const [stage, setStage] = useState<Stage>({ status: 'loading' })
  const [data, setData] = useState<PublicFormData | null>(null)
  const [rating, setRating] = useState(5)
  const [hover, setHover] = useState(0)
  const [quote, setQuote] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [company, setCompany] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let cancelled = false
    setStage({ status: 'loading' })
    api<PublicFormData>(`/api/public/forms/${encodeURIComponent(slug)}`)
      .then(result => { if (!cancelled) { setData(result); setStage({ status: 'ready' }) } })
      .catch(err => { if (!cancelled) setStage({ status: 'error', error: err instanceof Error ? err.message : 'This form could not be loaded.' }) })
    return () => { cancelled = true }
  }, [slug])

  useWallTitle(data ? `Share your story · ${data.brand.name}` : null)

  if (stage.status === 'loading') {
    return (
      <div className="stage-bg grid min-h-screen place-items-center px-5" aria-busy="true" aria-live="polite">
        <div className="text-center">
          <Logo className="pulse-soft justify-center text-xl" />
          <p className="mt-3 text-sm text-mist">Opening the form…</p>
        </div>
      </div>
    )
  }

  if (stage.status === 'error' || !data) {
    return (
      <div className="stage-bg grid min-h-screen place-items-center px-5 py-16">
        <div className="card w-full max-w-md p-8 text-center">
          <span className="mx-auto mb-5 inline-grid h-14 w-14 place-items-center rounded-2xl bg-rose/15 text-rose"><Icon name="form" size={26} /></span>
          <h1 className="m-0 font-display text-2xl font-extrabold tracking-tight">This form isn&rsquo;t available</h1>
          <p className="mt-2 text-sm leading-relaxed text-mist">{stage.status === 'error' ? stage.error : ''} The link may have changed or the form was removed.</p>
          <a href="/" className="btn btn-primary mt-6">Go to Raveproof</a>
        </div>
      </div>
    )
  }

  const accent = safeAccent(data.brand.accent)
  const onAccent = bestTextOn(accent)
  const pageStyle = {
    '--f-accent': accent,
    backgroundImage: `radial-gradient(760px 420px at 8% -6%, color-mix(in srgb, ${accent} 22%, transparent), transparent 62%), radial-gradient(680px 400px at 96% 4%, rgba(255, 196, 120, 0.38), transparent 60%), linear-gradient(180deg, #fcf8f2, #f7f0e6)`,
  } as CSSProperties

  const reset = () => {
    setRating(5); setQuote(''); setName(''); setRole(''); setCompany(''); setVideoUrl(''); setFormError('')
    setStage({ status: 'ready' })
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting) return
    setFormError('')
    if (name.trim().length < 2) { setFormError('Please add your name.'); return }
    if (quote.trim().length < 10) { setFormError('Tell us a little more — at least 10 characters.'); return }
    if (rating < 1 || rating > 5) { setFormError('Pick a star rating.'); return }
    setSubmitting(true)
    const payload = {
      authorName: name.trim(), authorRole: role.trim(), authorCompany: company.trim(), quote: quote.trim(),
      rating, videoUrl: videoUrl.trim(), website,
    }
    const result = await attempt(api<{ ok: true; thankYou: string }>(`/api/public/forms/${encodeURIComponent(slug)}/submit`, json('POST', payload)))
    setSubmitting(false)
    if (!result.ok) { setFormError(result.error); return }
    setStage({ status: 'done', thankYou: result.data.thankYou })
  }

  const shownRating = hover || rating

  return (
    <div className="form-page relative overflow-x-clip" style={pageStyle}>
      <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 py-6 sm:px-8 sm:py-8">
        <header className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2.5">
            {data.brand.logoUrl
              ? <img src={data.brand.logoUrl} alt="" className="h-9 w-9 rounded-xl object-cover" />
              : <span className="grid h-9 w-9 place-items-center rounded-xl text-sm font-extrabold" style={{ background: accent, color: onAccent }}>{data.brand.name.charAt(0).toUpperCase()}</span>}
            <span className="text-[1.02rem] font-bold tracking-tight">{data.brand.name}</span>
          </span>
          <span className="rounded-full border border-[#e3d6c8] bg-white/70 px-3 py-1 text-xs font-semibold text-[#6c6173]">Testimonial form</span>
        </header>

        <main className="flex flex-1 items-start justify-center py-8 sm:items-center sm:py-12">
          {stage.status === 'done' ? (
            <section className="pop w-full max-w-lg rounded-[28px] border border-[#eadfd3] bg-white/90 p-8 text-center shadow-[0_30px_70px_-40px_rgba(60,40,20,0.45)] sm:p-10" aria-live="polite">
              <span className="mx-auto mb-6 inline-grid h-16 w-16 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${accent} 18%, white)`, color: accent }}>
                <Icon name="heart" size={28} />
              </span>
              <h1 className="m-0 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Thank you!</h1>
              <p className="mx-auto mt-4 max-w-sm text-pretty text-[1.02rem] leading-relaxed text-[#5e5365]">{stage.thankYou}</p>
              <div className="mt-8 flex flex-col justify-center gap-2 sm:flex-row">
                <button type="button" className="btn" style={{ background: accent, color: onAccent }} onClick={reset}>Write another note</button>
                <a className="btn border border-[#e3d6c8] bg-white text-[#1d1620] hover:bg-[#f7f1e8]" href={data.brand.website || '/'}>Back to {data.brand.name}</a>
              </div>
            </section>
          ) : (
            <section className="w-full max-w-xl">
              <div className="mb-7 text-center">
                <p className="eyebrow m-0" style={{ color: accent }}>{data.form.title}</p>
                <h1 className="m-0 mt-3 text-balance font-serif text-[2rem] font-semibold leading-[1.12] tracking-[-0.02em] sm:text-[2.6rem]">{data.form.prompt}</h1>
                {data.form.intro && <p className="mx-auto mt-4 max-w-md text-pretty text-[0.98rem] leading-relaxed text-[#6c6173]">{data.form.intro}</p>}
              </div>

              <form onSubmit={submit} noValidate className="rounded-[28px] border border-[#eadfd3] bg-white/90 p-6 shadow-[0_30px_70px_-40px_rgba(60,40,20,0.45)] sm:p-8">
                <fieldset className="m-0 border-0 p-0">
                  <legend className="form-label mb-2 text-center">How would you rate your experience?</legend>
                  <div className="flex items-center justify-center gap-1.5" onMouseLeave={() => setHover(0)}>
                    {[1, 2, 3, 4, 5].map(n => (
                      <button
                        key={n} type="button" className="rounded-full p-1.5 transition-transform hover:scale-110"
                        style={{ color: n <= shownRating ? '#f0a11a' : '#e2d7ca' }}
                        aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={rating === n}
                        onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover(0)}
                        onClick={() => setRating(n)}
                      >
                        <Icon name="star" size={38} />
                      </button>
                    ))}
                  </div>
                  <p className="m-0 mt-1 text-center text-xs font-semibold text-[#8b7f93]" aria-live="polite">{rating} out of 5 stars</p>
                </fieldset>

                <div className="mt-6">
                  <label htmlFor="pf-quote" className="form-label">Your testimonial</label>
                  <textarea
                    id="pf-quote" className="form-input min-h-[130px] resize-y" required minLength={10} maxLength={1200}
                    placeholder="What did you love? What changed for you?" value={quote} onChange={e => setQuote(e.target.value)}
                  />
                  <p className="form-hint">{quote.trim().length < 10 ? 'At least 10 characters.' : `${quote.length}/1200`}</p>
                </div>

                <div className="mt-4">
                  <label htmlFor="pf-name" className="form-label">Your name</label>
                  <input id="pf-name" className="form-input" required autoComplete="name" maxLength={80} placeholder="e.g. Maya Kusuma" value={name} onChange={e => setName(e.target.value)} />
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="pf-role" className="form-label">Role <span className="font-normal normal-case tracking-normal text-[#9a8c85]">(optional)</span></label>
                    <input id="pf-role" className="form-input" autoComplete="organization-title" maxLength={80} placeholder="Founder" value={role} onChange={e => setRole(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="pf-company" className="form-label">Company <span className="font-normal normal-case tracking-normal text-[#9a8c85]">(optional)</span></label>
                    <input id="pf-company" className="form-input" autoComplete="organization" maxLength={80} placeholder="Bloom & Co." value={company} onChange={e => setCompany(e.target.value)} />
                  </div>
                </div>

                {data.allowVideo && (
                  <div className="mt-4">
                    <label htmlFor="pf-video" className="form-label">Video link <span className="font-normal normal-case tracking-normal text-[#9a8c85]">(optional)</span></label>
                    <input id="pf-video" className="form-input" type="url" inputMode="url" maxLength={300} placeholder="https://youtu.be/… or https://vimeo.com/…" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} />
                    <p className="form-hint">A YouTube or Vimeo link to a short video review.</p>
                  </div>
                )}

                <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                  <label htmlFor="pf-website">Leave this field empty</label>
                  <input id="pf-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={e => setWebsite(e.target.value)} />
                </div>

                {formError && (
                  <p role="alert" className="mt-5 rounded-xl border border-[#f3c4c4] bg-[#fff4f2] px-3.5 py-2.5 text-sm font-semibold text-[#9b2c2c]">{formError}</p>
                )}

                <button
                  type="submit" disabled={submitting}
                  className="btn mt-6 min-h-[52px] w-full rounded-full px-6 text-[1.02rem] font-bold shadow-[0_16px_34px_-16px_rgba(0,0,0,0.45)] transition-transform hover:-translate-y-px"
                  style={{ background: accent, color: onAccent }}
                >
                  {submitting ? 'Sending your note…' : 'Send my testimonial'}
                  {!submitting && <Icon name="arrowRight" size={18} />}
                </button>
                <p className="form-hint mt-3 text-center">No account needed. {data.brand.name} reviews every note before it appears on their wall.</p>
              </form>
            </section>
          )}
        </main>

        <footer className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 pb-1 text-center text-xs text-[#8b7f93]">
          <span>Made with</span>
          <a href="/" className="inline-flex items-center gap-1 font-semibold text-[#5e5365] underline decoration-[#d8c9bb] underline-offset-2 hover:text-[#1d1620]">
            <Icon name="heart" size={12} /> Raveproof
          </a>
          <span>· collect your own testimonials free</span>
        </footer>
      </div>
    </div>
  )
}
