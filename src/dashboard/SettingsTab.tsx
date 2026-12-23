import { useState, type FormEvent } from 'react'
import { DEFAULT_ACCENT } from '../../shared/board'
import { api, attempt, json, type PlanInfo, type Workspace } from '../api'
import { Icon } from '../icons'
import { Modal } from '../ui'
import { go } from '../nav'
import type { TabProps } from './shared'

const ACCENTS = ['#FF3D6E', '#FF8A3D', '#FFD166', '#3DDC97', '#38BDF8', '#8B5CF6', '#C96F4A', '#1D1620']
const HEX = /^#[0-9a-fA-F]{6}$/

export function SettingsTab({ data, setData, notify }: TabProps) {
  const ws = data.workspace
  const isDemo = ws.isDemo

  // ---- workspace details ----
  const [name, setName] = useState(ws.name)
  const [brandName, setBrandName] = useState(ws.brandName)
  const [website, setWebsite] = useState(ws.website)
  const [logoUrl, setLogoUrl] = useState(ws.logoUrl)
  const [accent, setAccent] = useState(ws.accent)
  const [wsError, setWsError] = useState('')
  const [savingWs, setSavingWs] = useState(false)

  const saveWorkspace = async (event: FormEvent) => {
    event.preventDefault()
    if (savingWs) return
    setWsError('')
    if (name.trim().length < 2) { setWsError('Workspace name needs at least 2 characters.'); return }
    if (brandName.trim().length < 2) { setWsError('Brand name needs at least 2 characters.'); return }
    if (!HEX.test(accent)) { setWsError('Accent must be a 6-digit hex colour like #FF3D6E.'); return }
    setSavingWs(true)
    const result = await attempt(api<{ workspace: Workspace; plan: PlanInfo }>('/api/workspace', json('PUT', {
      name: name.trim(), brandName: brandName.trim(), website: website.trim(), logoUrl: logoUrl.trim(), accent: accent.toUpperCase(),
    })))
    setSavingWs(false)
    if (!result.ok) { setWsError(result.error); return }
    setData(prev => ({ ...prev, workspace: result.data.workspace, plan: result.data.plan }))
    setAccent(result.data.workspace.accent)
    notify('Workspace details saved.')
  }

  // ---- export ----
  const [downloading, setDownloading] = useState<'csv' | 'json' | null>(null)
  const download = async (format: 'csv' | 'json') => {
    if (downloading) return
    setDownloading(format)
    try {
      const res = await fetch(`/api/workspace/export?format=${format}`)
      if (!res.ok) {
        const body = await res.json().catch(() => null) as { error?: string } | null
        throw new Error(body?.error ?? 'Export failed. Please try again.')
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = format === 'csv' ? 'raveproof-testimonials.csv' : 'raveproof-testimonials.json'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      notify(`Exported ${data.testimonials.length} testimonials as ${format.toUpperCase()}.`)
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Export failed. Please try again.')
    } finally {
      setDownloading(null)
    }
  }

  // ---- password ----
  const [currentPw, setCurrentPw] = useState('')
  const [nextPw, setNextPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [pwError, setPwError] = useState('')
  const [savingPw, setSavingPw] = useState(false)

  const changePassword = async (event: FormEvent) => {
    event.preventDefault()
    if (savingPw) return
    setPwError('')
    if (!currentPw) { setPwError('Enter your current password.'); return }
    if (nextPw.length < 8) { setPwError('New password needs at least 8 characters.'); return }
    if (nextPw !== confirmPw) { setPwError('The new passwords do not match.'); return }
    if (nextPw === currentPw) { setPwError('Pick a new password that is different from your current one.'); return }
    setSavingPw(true)
    const result = await attempt(api<{ ok: true }>('/api/workspace/password', json('POST', { currentPassword: currentPw, newPassword: nextPw })))
    setSavingPw(false)
    if (!result.ok) { setPwError(result.error); return }
    setCurrentPw(''); setNextPw(''); setConfirmPw('')
    notify('Password updated. Use it next time you sign in.')
  }

  // ---- delete ----
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const deleteWorkspace = async () => {
    if (deleting || confirmText !== 'DELETE') return
    setDeleting(true)
    setDeleteError('')
    const result = await attempt(api<{ ok: true }>('/api/workspace', { method: 'DELETE' }))
    setDeleting(false)
    if (!result.ok) { setDeleteError(result.error); return }
    go('/')
  }

  const expiry = ws.expiresAt ? new Date(ws.expiresAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : null
  const presetAccent = HEX.test(accent) ? accent.toUpperCase() : DEFAULT_ACCENT

  return (
    <div className="space-y-6">
      <div>
        <h1 className="m-0 font-display text-[1.9rem] font-extrabold tracking-[-0.03em] sm:text-4xl">Settings</h1>
        <p className="m-0 mt-1.5 max-w-2xl text-[0.95rem] leading-relaxed text-mist">
          Your workspace, brand defaults, exports and account. You are in control of your data — take it with you or delete it whenever you like.
        </p>
      </div>

      {isDemo && (
        <div className="flex flex-col gap-3 rounded-2xl border border-lemon/30 bg-lemon/8 p-4 text-sm leading-relaxed text-[#ffe9bf] sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0">
            <strong className="font-bold text-lemon">Demo workspace.</strong> It works like a real workspace but expires automatically{expiry ? ` on ${expiry}` : ' in 48 hours'}. Nothing here is permanent — create a free account for a workspace of your own.
          </p>
          <a href="/register" className="btn btn-primary btn-sm flex-none">Create free account</a>
        </div>
      )}

      {/* ---- workspace details ---- */}
      <section className="card p-5 sm:p-6">
        <div className="mb-5">
          <h2 className="m-0 font-display text-xl font-extrabold tracking-tight">Workspace &amp; brand</h2>
          <p className="m-0 mt-1 text-sm leading-relaxed text-mist">Your brand name, logo and accent appear on public forms and new walls. Each wall can still override its own accent.</p>
        </div>
        <form onSubmit={saveWorkspace} noValidate className="space-y-4">
          {wsError && <p role="alert" className="m-0 rounded-xl border border-rose/35 bg-rose/10 px-3.5 py-2.5 text-sm font-semibold text-[#ffb1c4]">{wsError}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="s-name" className="label">Workspace name</label>
              <input id="s-name" className="input" maxLength={60} required value={name} onChange={e => setName(e.target.value)} />
              <p className="hint">For your eyes only, shown in the top bar.</p>
            </div>
            <div>
              <label htmlFor="s-brand" className="label">Brand name</label>
              <input id="s-brand" className="input" maxLength={60} required value={brandName} onChange={e => setBrandName(e.target.value)} />
              <p className="hint">Shown on your public wall header and form.</p>
            </div>
            <div>
              <label htmlFor="s-website" className="label">Website <span className="font-normal normal-case tracking-normal text-faint">(optional)</span></label>
              <input id="s-website" className="input" type="url" maxLength={300} placeholder="https://yourbrand.com" value={website} onChange={e => setWebsite(e.target.value)} />
            </div>
            <div>
              <label htmlFor="s-logo" className="label">Logo URL <span className="font-normal normal-case tracking-normal text-faint">(optional)</span></label>
              <input id="s-logo" className="input" type="url" maxLength={300} placeholder="https://yourbrand.com/logo.png" value={logoUrl} onChange={e => setLogoUrl(e.target.value)} />
            </div>
          </div>

          <div>
            <span className="label">Brand accent</span>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENTS.map(preset => (
                <button
                  key={preset} type="button" aria-label={`Use accent ${preset}`} aria-pressed={presetAccent === preset}
                  onClick={() => setAccent(preset)}
                  className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-110 ${presetAccent === preset ? 'border-white shadow-[0_0_0_3px_rgba(255,255,255,0.16)]' : 'border-white/15'}`}
                  style={{ background: preset }}
                />
              ))}
              <label className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-ink/40 pl-1.5 pr-3 text-xs font-semibold text-mist">
                <input type="color" aria-label="Pick a custom brand accent colour" className="h-6 w-7 cursor-pointer rounded-full border-0 bg-transparent p-0" value={presetAccent} onChange={e => setAccent(e.target.value.toUpperCase())} />
                Custom
              </label>
              <input type="text" aria-label="Brand accent hex code" className="input !min-h-9 !w-[104px] !rounded-full text-center font-mono text-xs uppercase" maxLength={7} value={accent} onChange={e => setAccent(e.target.value.toUpperCase())} spellCheck={false} />
            </div>
            <p className="hint">Used on public forms, new walls and as the default accent in the dashboard.</p>
          </div>

          <div className="pt-1">
            <button type="submit" className="btn btn-primary" disabled={savingWs}>
              {savingWs ? 'Saving…' : 'Save workspace details'}
              {!savingWs && <Icon name="check" size={16} />}
            </button>
          </div>
        </form>
      </section>

      {/* ---- export ---- */}
      <section className="card p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="m-0 font-display text-xl font-extrabold tracking-tight">Export your testimonials</h2>
            <p className="m-0 mt-1 text-sm leading-relaxed text-mist">Download every testimonial — including pending and hidden notes — with names, roles, quotes, ratings, tags, status and source. CSV opens in any spreadsheet; JSON is ready for your own tools.</p>
          </div>
          <div className="flex flex-none flex-wrap gap-2">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => void download('csv')} disabled={downloading !== null}>
              <Icon name="download" size={15} /> {downloading === 'csv' ? 'Preparing…' : 'Download CSV'}
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => void download('json')} disabled={downloading !== null}>
              <Icon name="download" size={15} /> {downloading === 'json' ? 'Preparing…' : 'Download JSON'}
            </button>
          </div>
        </div>
      </section>

      {/* ---- password ---- */}
      <section className="card p-5 sm:p-6">
        <h2 className="m-0 font-display text-xl font-extrabold tracking-tight">Password</h2>
        {isDemo ? (
          <p className="m-0 mt-2 max-w-2xl text-sm leading-relaxed text-mist">Demo workspaces use a magic session and have no password to change. They expire automatically after 48 hours. Create a free workspace to get a permanent account with an email and password.</p>
        ) : (
          <>
            <p className="m-0 mt-1 text-sm leading-relaxed text-mist">Passwords are hashed with PBKDF2 (100,000 iterations, per-account salt) and never stored in plain text.</p>
            <form onSubmit={changePassword} noValidate className="mt-5 space-y-4">
              {pwError && <p role="alert" className="m-0 rounded-xl border border-rose/35 bg-rose/10 px-3.5 py-2.5 text-sm font-semibold text-[#ffb1c4]">{pwError}</p>}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="pw-current" className="label">Current password</label>
                  <input id="pw-current" type="password" className="input" autoComplete="current-password" maxLength={128} value={currentPw} onChange={e => setCurrentPw(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="pw-new" className="label">New password</label>
                  <input id="pw-new" type="password" className="input" autoComplete="new-password" minLength={8} maxLength={128} placeholder="8+ characters" value={nextPw} onChange={e => setNextPw(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="pw-confirm" className="label">Confirm new password</label>
                  <input id="pw-confirm" type="password" className="input" autoComplete="new-password" maxLength={128} value={confirmPw} onChange={e => setConfirmPw(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={savingPw}>
                {savingPw ? 'Updating…' : 'Update password'}
                {!savingPw && <Icon name="lock" size={15} />}
              </button>
            </form>
          </>
        )}
      </section>

      {/* ---- danger zone ---- */}
      <section className="rounded-[20px] border border-rose/30 bg-rose/[0.05] p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 className="m-0 font-display text-xl font-extrabold tracking-tight text-[#ffb1c4]">{isDemo ? 'Delete demo workspace' : 'Delete workspace'}</h2>
            <p className="m-0 mt-1.5 text-sm leading-relaxed text-mist">
              {isDemo
                ? 'Remove this demo workspace and its sample walls, forms, testimonials and analytics right now. It would also expire on its own within 48 hours. This cannot be undone.'
                : 'Permanently delete this workspace, its walls (public links stop working), forms, testimonials, analytics and your login. Export first if you want a copy. This cannot be undone.'}
            </p>
          </div>
          <button type="button" className="btn btn-danger flex-none self-start md:self-auto" onClick={() => { setConfirmText(''); setDeleteError(''); setConfirmOpen(true) }}>
            <Icon name="trash" size={16} /> {isDemo ? 'Delete demo' : 'Delete workspace'}
          </button>
        </div>
      </section>

      {confirmOpen && (
        <Modal title={isDemo ? 'Delete demo workspace?' : 'Delete workspace permanently?'} onClose={() => { if (!deleting) setConfirmOpen(false) }}>
          <div className="space-y-4">
            <p className="m-0 text-sm leading-relaxed text-mist">
              This immediately removes <strong className="text-cream">{ws.name}</strong> along with every wall, form, testimonial and analytics row in it. Public wall and form links will return “not found”. {isDemo ? '' : 'Your login will stop working and this cannot be undone.'}
            </p>
            {deleteError && <p role="alert" className="m-0 rounded-xl border border-rose/35 bg-rose/10 px-3.5 py-2.5 text-sm font-semibold text-[#ffb1c4]">{deleteError}</p>}
            <div>
              <label htmlFor="delete-confirm" className="label">Type DELETE to confirm</label>
              <input id="delete-confirm" className="input font-mono uppercase tracking-widest" autoComplete="off" placeholder="DELETE" value={confirmText} onChange={e => setConfirmText(e.target.value.toUpperCase())} />
            </div>
            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmOpen(false)} disabled={deleting}>Keep workspace</button>
              <button type="button" className="btn btn-danger" disabled={deleting || confirmText !== 'DELETE'} onClick={() => void deleteWorkspace()}>
                {deleting ? 'Deleting…' : isDemo ? 'Delete demo workspace' : 'Delete forever'}
                {!deleting && <Icon name="trash" size={15} />}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
