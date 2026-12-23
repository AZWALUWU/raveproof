import { useRef, useState, type FormEvent } from 'react'
import { PLANS, type PlanKey } from '../../shared/board'
import { api, attempt, formatInt, json } from '../api'
import { Icon } from '../icons'
import type { TabProps } from './shared'

const ORDER: PlanKey[] = ['free', 'pro', 'agency']

export function UpgradeTab({ data, userEmail, notify }: TabProps & { userEmail: string }) {
  const [email, setEmail] = useState(userEmail)
  const [plan, setPlan] = useState<'pro' | 'agency'>(data.plan.billingPlan === 'agency' ? 'agency' : 'pro')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<{ email: string; plan: 'pro' | 'agency' } | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  const jumpToWaitlist = (choice: 'pro' | 'agency') => {
    setPlan(choice)
    setDone(null)
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const field = document.getElementById('waitlist-email')
    field?.focus({ preventScroll: true })
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (sending) return
    setError('')
    const trimmed = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) { setError('Enter a valid email address.'); return }
    setSending(true)
    const result = await attempt(api<{ ok: true; message: string }>('/api/leads', json('POST', { email: trimmed, plan, note: note.trim() })))
    setSending(false)
    if (!result.ok) { setError(result.error); return }
    setDone({ email: trimmed, plan })
    setNote('')
    notify('You are on the waitlist.')
  }

  const usage = [
    { label: 'Walls', used: data.walls.length, max: data.plan.limits.walls },
    { label: 'Forms', used: data.forms.length, max: data.plan.limits.forms },
    { label: 'Testimonials', used: data.testimonials.length, max: data.plan.limits.testimonials },
  ]
  const effective = PLANS[data.plan.key]
  const billing = PLANS[data.plan.billingPlan]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="m-0 font-display text-[1.9rem] font-extrabold tracking-[-0.03em] sm:text-4xl">Plans &amp; upgrade</h1>
        <p className="m-0 mt-1.5 max-w-2xl text-[0.95rem] leading-relaxed text-mist">
          Honest, flat pricing with no per-seat maze. Billing is not open yet — during the public beta we would rather earn your feedback than your card details.
        </p>
      </div>

      <section className="card overflow-hidden border-rose/30 bg-[linear-gradient(115deg,rgba(255,61,110,0.16),rgba(34,26,49,0.92)_48%,rgba(139,92,246,0.14))]">
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
          <div>
            <span className="chip chip-lemon"><Icon name="sparkle" size={13} /> {data.plan.beta ? 'Public beta — Pro unlocked free' : 'Plans'}</span>
            <h2 className="m-0 mt-4 font-display text-2xl font-extrabold tracking-tight sm:text-[1.8rem]">
              {data.plan.beta ? `You have ${effective.name} features right now.` : `You are on the ${effective.name} plan.`}
            </h2>
            <p className="m-0 mt-2 max-w-xl text-[0.94rem] leading-relaxed text-mist">
              {data.plan.beta
                ? `Your workspace's billing plan is ${billing.name}, and while billing is being finished every workspace gets ${effective.name} limits unlocked at no cost: ${effective.walls} walls, ${effective.forms} forms, ${formatInt(effective.testimonials)} testimonials${effective.video ? ', video links' : ''} and ${effective.themes.length} wall themes. No card, no trial countdown, nothing to cancel.`
                : `Your workspace is on the ${effective.name} plan at $${effective.price}/month.`}
            </p>
            {!data.plan.canHideBranding && <p className="m-0 mt-2 text-sm text-[#ffb1c4]">Hiding Raveproof branding is not included in your current plan.</p>}
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
            <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-mist">Usage on this workspace</p>
            <div className="mt-3.5 space-y-3">
              {usage.map(item => {
                const pct = Math.min(100, Math.round((item.used / item.max) * 100))
                return (
                  <div key={item.label}>
                    <div className="flex items-baseline justify-between text-[0.82rem]">
                      <span className="font-semibold text-cream">{item.label}</span>
                      <span className="tabular-nums text-mist">{formatInt(item.used)} / {formatInt(item.max)}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/8">
                      <div className={`h-full rounded-full ${pct >= 90 ? 'bg-gradient-to-r from-lemon to-tangerine' : 'grad-bg'}`} style={{ width: `${Math.max(pct, item.used > 0 ? 4 : 0)}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="grid items-stretch gap-4 lg:grid-cols-3">
        {ORDER.map(key => {
          const info = PLANS[key]
          const active = key === data.plan.key
          const isAgency = key === 'agency'
          return (
            <article key={key} className={`card flex flex-col p-6 ${active ? 'border-rose/50 bg-[linear-gradient(165deg,rgba(255,61,110,0.12),rgba(34,26,49,0.92)_45%)]' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="m-0 font-display text-xl font-extrabold tracking-tight">{info.name}</h2>
                {active ? <span className="chip chip-mint"><Icon name="check" size={12} /> Active now</span> : <span className="chip">{key === 'free' ? 'Starter' : 'When billing opens'}</span>}
              </div>
              <p className="m-0 mt-1.5 text-sm text-mist">{info.blurb}</p>
              <p className="m-0 mt-5 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-extrabold tracking-[-0.035em]">${info.price}</span>
                <span className="text-sm text-mist">/ month</span>
              </p>
              <ul className="m-0 mt-5 flex list-none flex-col gap-2 p-0 text-[0.9rem]">
                {info.features.map(feature => (
                  <li key={feature} className="flex items-start gap-2.5 text-cream/90"><Icon name="check" size={15} className="mt-0.5 flex-none text-mint" /> {feature}</li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                {active ? (
                  <p className="m-0 rounded-full border border-mint/25 bg-mint/10 px-4 py-2.5 text-center text-sm font-bold text-[#8ff0c4]">Active on your workspace</p>
                ) : key === 'free' ? (
                  <p className="m-0 rounded-full border border-line bg-white/3 px-4 py-2.5 text-center text-[0.82rem] font-semibold text-mist">Every workspace keeps a Free tier</p>
                ) : (
                  <button type="button" className={`btn w-full ${isAgency ? 'btn-outline' : 'btn-primary'}`} onClick={() => jumpToWaitlist(isAgency ? 'agency' : 'pro')}>
                    Join the {info.name} waitlist <Icon name="arrowRight" size={16} />
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>

      <section ref={formRef} className="card scroll-mt-24 p-5 sm:p-7" aria-labelledby="waitlist-title">
        {done ? (
          <div className="pop mx-auto max-w-xl py-4 text-center" aria-live="polite">
            <span className="mx-auto mb-5 inline-grid h-16 w-16 place-items-center rounded-full bg-mint/15 text-mint"><Icon name="check" size={30} /></span>
            <h2 id="waitlist-title" className="m-0 font-display text-2xl font-extrabold tracking-tight">You&rsquo;re on the list.</h2>
            <p className="m-0 mt-2 text-sm leading-relaxed text-mist">
              We saved <strong className="text-cream">{done.email}</strong> for the <strong className="text-cream">{PLANS[done.plan].name}</strong> waitlist (${PLANS[done.plan].price}/month when billing opens). We will email you before anything is charged. You keep {effective.name} features free for the rest of the beta.
            </p>
            <button type="button" className="btn btn-outline btn-sm mt-5" onClick={() => setDone(null)}>Change my answer or plan</button>
          </div>
        ) : (
          <div className="grid gap-7 lg:grid-cols-[.9fr_1.1fr]">
            <div>
              <p className="eyebrow m-0">No card, no commitment</p>
              <h2 id="waitlist-title" className="m-0 mt-2.5 font-display text-2xl font-extrabold tracking-tight sm:text-[1.8rem]">Join the Pro or Agency waitlist.</h2>
              <p className="m-0 mt-2.5 text-[0.94rem] leading-relaxed text-mist">
                We are opening paid plans only after the beta has earned it. Leave your email and tell us what you would use it for — it genuinely shapes what we build next and who gets invited first.
              </p>
              <ul className="m-0 mt-4 flex list-none flex-col gap-2 p-0 text-sm text-mist">
                <li className="flex items-start gap-2"><Icon name="check" size={15} className="mt-0.5 flex-none text-mint" /> Pro planned at $19/month: 5 walls, 5 forms, 250 testimonials.</li>
                <li className="flex items-start gap-2"><Icon name="check" size={15} className="mt-0.5 flex-none text-mint" /> Agency planned at $49/month: 25 walls, 25 forms, 2,000 testimonials, Sunset theme.</li>
                <li className="flex items-start gap-2"><Icon name="check" size={15} className="mt-0.5 flex-none text-mint" /> No payment details are collected here. Nothing auto-charges when billing opens.</li>
              </ul>
            </div>

            <form onSubmit={submit} noValidate className="space-y-4">
              {error && <p role="alert" className="m-0 rounded-xl border border-rose/35 bg-rose/10 px-3.5 py-2.5 text-sm font-semibold text-[#ffb1c4]">{error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="waitlist-email" className="label">Email</label>
                  <input id="waitlist-email" type="email" className="input" autoComplete="email" inputMode="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@studio.com" />
                </div>
                <div>
                  <label htmlFor="waitlist-plan" className="label">Which plan?</label>
                  <select id="waitlist-plan" className="input" value={plan} onChange={e => setPlan(e.target.value as 'pro' | 'agency')}>
                    <option value="pro">Pro — $19/mo planned</option>
                    <option value="agency">Agency — $49/mo planned</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="waitlist-note" className="label">What would you use it for? <span className="font-normal normal-case tracking-normal text-faint">(optional)</span></label>
                <textarea id="waitlist-note" className="input !min-h-[84px]" rows={3} maxLength={300} placeholder="e.g. A wall of love for my pottery studio and two client sites a month." value={note} onChange={e => setNote(e.target.value)} />
                <p className="hint flex justify-between"><span>Helps us prioritise features and invites.</span><span>{note.length}/300</span></p>
              </div>
              <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={sending}>
                {sending ? 'Adding you…' : 'Join the waitlist'}
                {!sending && <Icon name="arrowRight" size={16} />}
              </button>
              <p className="m-0 text-xs leading-relaxed text-faint">We store your email, chosen plan and note in this workspace until billing opens. Submitting again updates your answer.</p>
            </form>
          </div>
        )}
      </section>
    </div>
  )
}
