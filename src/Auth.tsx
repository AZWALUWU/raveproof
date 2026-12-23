import { useState, type FormEvent } from 'react'
import { api, attempt, json, startDemo, type User } from './api'
import { Icon, Logo, Stars } from './icons'
import { go } from './nav'

export function Auth({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<'form' | 'demo' | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return
    setError('')
    const trimmed = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) { setError('Enter a valid email address.'); return }
    if (password.length < 8) { setError('Password needs at least 8 characters.'); return }
    setBusy('form')
    const result = await attempt(api<{ user: User }>(isRegister ? '/api/auth/register' : '/api/auth/login', json('POST', { email: trimmed, password })))
    if (!result.ok) { setBusy(null); setError(result.error); return }
    go('/app')
  }

  const demo = async () => {
    if (busy) return
    setError('')
    setBusy('demo')
    const result = await attempt(startDemo())
    if (!result.ok) { setBusy(null); setError(result.error); return }
    go('/app')
  }

  return (
    <div className="stage-bg min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="/" className="no-underline" style={{ color: 'inherit' }} aria-label="Raveproof home"><Logo className="text-[1.05rem]" /></a>
        <a href="/w/fern-and-field" className="text-sm font-semibold text-mist no-underline hover:text-cream">See a live wall <span aria-hidden="true">↗</span></a>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-14 lg:pt-12">
        <section className="min-w-0">
          <p className="eyebrow m-0">Public beta · Pro features unlocked free</p>
          <h1 className="m-0 mt-4 max-w-xl text-balance font-display text-[2.5rem] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[3.3rem]">
            {isRegister ? 'Your first wall of love is five minutes away.' : 'Welcome back. Your rave reviews are waiting.'}
          </h1>
          <p className="m-0 mt-5 max-w-lg text-pretty text-[1.04rem] leading-relaxed text-mist">
            {isRegister
              ? 'Send customers one link, approve the notes you love, then embed them anywhere with a single line of code. No card needed during the beta.'
              : 'Sign in to moderate new notes, tune your walls, and see which pages turn happy customers into your best salespeople.'}
          </p>

          <div className="relative mt-10 hidden max-w-lg sm:block">
            <div className="demo-card float-a ml-0 w-[86%] -rotate-1">
              <Stars value={5} className="text-lemon" />
              <p className="mb-3 mt-2.5 text-pretty text-[0.98rem] leading-relaxed">“They rebuilt our booking site in three weeks. Enquiries are up, tickets are down, and the whole team can update it without me.”</p>
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-lemon/20 text-xs font-extrabold text-lemon">DP</span>
                <div><p className="m-0 text-sm font-bold">Dimas Prasetyo</p><p className="m-0 text-xs text-mist">CEO · Aruna Logistics</p></div>
              </div>
            </div>
            <div className="demo-card light float-b ml-auto -mt-6 w-[72%] rotate-1">
              <Stars value={5} className="text-[#ef9d12]" />
              <p className="mb-3 mt-2 text-pretty text-[0.96rem] leading-relaxed">“The clearest design process I have been through. Every review felt calm and focused.”</p>
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#ffe2cc] text-[0.7rem] font-extrabold text-[#8a3c14]">SL</span>
                <div><p className="m-0 text-[0.85rem] font-bold">Sarah Lim</p><p className="demo-muted m-0 text-[0.72rem]">Head of Marketing · Kopi Kita</p></div>
              </div>
            </div>
            <p className="mt-4 text-center text-[0.72rem] text-faint">Sample notes from the Halcyon Studio demo workspace.</p>
          </div>
        </section>

        <section className="card relative mx-auto w-full max-w-md p-6 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] sm:p-8">
          <div className="mb-6 flex items-center gap-1 rounded-full border border-line bg-ink/50 p-1 text-sm font-semibold">
            <a href="/login" className={`flex-1 rounded-full px-3 py-2 text-center no-underline ${!isRegister ? 'bg-white/10 text-cream' : 'text-mist hover:text-cream'}`} aria-current={!isRegister ? 'page' : undefined}>Sign in</a>
            <a href="/register" className={`flex-1 rounded-full px-3 py-2 text-center no-underline ${isRegister ? 'bg-white/10 text-cream' : 'text-mist hover:text-cream'}`} aria-current={isRegister ? 'page' : undefined}>Create account</a>
          </div>

          <h2 className="m-0 font-display text-2xl font-extrabold tracking-tight">{isRegister ? 'Start free' : 'Sign in to Raveproof'}</h2>
          <p className="m-0 mt-1.5 text-sm text-mist">{isRegister ? 'Free workspace, no card. Billing is not even open yet.' : 'Use the email and password for your workspace.'}</p>

          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="auth-email" className="label">Email</label>
              <input id="auth-email" type="email" className="input" autoComplete="email" inputMode="email" placeholder="you@studio.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor="auth-password" className="label">Password</label>
                <span className="text-[0.72rem] text-faint">8+ characters</span>
              </div>
              <div className="relative">
                <input id="auth-password" type={showPassword ? 'text' : 'password'} className="input pr-12" autoComplete={isRegister ? 'new-password' : 'current-password'} placeholder={isRegister ? 'Pick something memorable' : 'Your password'} value={password} onChange={e => setPassword(e.target.value)} required minLength={8} maxLength={128} />
                <button type="button" className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-mist hover:bg-white/8 hover:text-cream" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                </button>
              </div>
            </div>

            {error && <p role="alert" className="m-0 rounded-xl border border-rose/35 bg-rose/10 px-3.5 py-2.5 text-sm font-semibold text-[#ffb1c4]">{error}</p>}

            <button type="submit" className="btn btn-primary w-full" disabled={busy !== null}>
              {busy === 'form' ? 'One moment…' : isRegister ? 'Create my free workspace' : 'Sign in'}
              {busy !== 'form' && <Icon name="arrowRight" size={17} />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-faint">
            <span className="h-px flex-1 bg-line" /> or skip the form <span className="h-px flex-1 bg-line" />
          </div>

          <button type="button" className="btn btn-outline w-full" onClick={demo} disabled={busy !== null}>
            <Icon name="sparkle" size={17} className="text-lemon" />
            {busy === 'demo' ? 'Setting up your demo…' : 'Try the live demo workspace'}
          </button>
          <p className="m-0 mt-3 text-center text-xs leading-relaxed text-faint">
            Loaded with a sample brand, 16 notes, 2 walls and analytics. Nothing to install, expires in 48 hours.
          </p>

          {isRegister && (
            <p className="m-0 mt-5 border-t border-line pt-4 text-center text-[0.78rem] leading-relaxed text-faint">
              By creating an account you agree to keep testimonials genuine. Raveproof is for real customer words — no fabricated or AI-invented reviews.
            </p>
          )}
        </section>
      </main>
    </div>
  )
}
