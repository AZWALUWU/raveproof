import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ApiError, api, attempt, formatInt, startDemo, type AppData, type User } from './api'
import { Icon, Logo, type IconName } from './icons'
import { go } from './nav'
import { AnalyticsTab } from './dashboard/AnalyticsTab'
import { FormsTab } from './dashboard/FormsTab'
import { InboxTab } from './dashboard/Inbox'
import { SettingsTab } from './dashboard/SettingsTab'
import { UpgradeTab } from './dashboard/UpgradeTab'
import { WallsTab } from './dashboard/WallsTab'
import type { TabKey } from './dashboard/shared'

const TABS: { key: TabKey; label: string; icon: IconName }[] = [
  { key: 'inbox', label: 'Inbox', icon: 'inbox' },
  { key: 'walls', label: 'Walls', icon: 'wall' },
  { key: 'forms', label: 'Forms', icon: 'form' },
  { key: 'analytics', label: 'Analytics', icon: 'chart' },
  { key: 'settings', label: 'Settings', icon: 'settings' },
  { key: 'upgrade', label: 'Upgrade', icon: 'sparkle' },
]

function tabFromHash(): TabKey {
  const hash = location.hash.replace('#', '')
  return TABS.some(t => t.key === hash) ? (hash as TabKey) : 'inbox'
}

function expiryLabel(ms: number): string {
  if (ms <= 0) return 'expired'
  const totalMinutes = Math.ceil(ms / 60_000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
}

function CenterCard({ children }: { children: ReactNode }) {
  return (
    <div className="stage-bg grid min-h-screen place-items-center px-5 py-16">
      <div className="w-full max-w-md text-center">
        <a href="/" className="no-underline" style={{ color: 'inherit' }} aria-label="Raveproof home"><Logo className="mb-8 justify-center text-lg" /></a>
        <div className="card p-8">{children}</div>
      </div>
    </div>
  )
}

export function Dashboard() {
  const [stage, setStage] = useState<'checking' | 'anon' | 'error' | 'ready'>('checking')
  const [user, setUser] = useState<User | null>(null)
  const [appData, setAppData] = useState<AppData | null>(null)
  const [loadError, setLoadError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)
  const [tab, setTab] = useState<TabKey>(() => tabFromHash())
  const [toastMsg, setToastMsg] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const [demoBusy, setDemoBusy] = useState(false)
  const toastTimer = useRef<number | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    let cancelled = false
    setStage('checking')
    ;(async () => {
      try {
        const me = await api<{ user: User | null }>('/api/auth/me')
        if (cancelled) return
        if (!me.user) { setStage('anon'); return }
        const data = await api<AppData>('/api/app')
        if (cancelled) return
        setUser(me.user)
        setAppData(data)
        setStage('ready')
      } catch (error) {
        if (cancelled) return
        if (error instanceof ApiError && error.status === 401) { setStage('anon'); return }
        setLoadError(error instanceof Error ? error.message : 'Could not load your workspace. Please try again.')
        setStage('error')
      }
    })()
    return () => { cancelled = true }
  }, [reloadTick])

  useEffect(() => {
    if (stage === 'anon') go('/login')
  }, [stage])

  useEffect(() => () => { if (toastTimer.current) window.clearTimeout(toastTimer.current) }, [])

  useEffect(() => {
    if (stage !== 'ready' || !appData?.workspace.isDemo) return
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [stage, appData?.workspace.isDemo])

  const notify = useCallback((message: string) => {
    setToastMsg(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToastMsg(''), 3400)
  }, [])

  const setData = useCallback((updater: (prev: AppData) => AppData) => {
    setAppData(prev => (prev ? updater(prev) : prev))
  }, [])

  const goTab = useCallback((next: TabKey) => {
    setTab(next)
    history.replaceState(null, '', `${location.pathname}${location.search}#${next}`)
    window.scrollTo({ top: 0 })
  }, [])

  const signOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    await attempt(api<{ ok: true }>('/api/auth/logout', { method: 'POST' }))
    go('/login')
  }

  const openDemo = async () => {
    if (demoBusy) return
    setDemoBusy(true)
    const result = await attempt(startDemo())
    setDemoBusy(false)
    if (!result.ok) { notify(result.error); return }
    setReloadTick(t => t + 1)
    goTab('inbox')
  }

  if (stage === 'checking') {
    return (
      <div className="stage-bg grid min-h-screen place-items-center px-5" aria-busy="true" aria-live="polite">
        <div className="text-center">
          <Logo className="pulse-soft justify-center text-xl" />
          <p className="mt-3 text-sm text-mist">Opening your workspace…</p>
        </div>
      </div>
    )
  }

  if (stage === 'anon') {
    return (
      <CenterCard>
        <span className="mx-auto mb-5 inline-grid h-14 w-14 place-items-center rounded-2xl bg-rose/15 text-rose"><Icon name="lock" size={26} /></span>
        <h1 className="m-0 font-display text-2xl font-extrabold tracking-tight">Taking you to sign in…</h1>
        <p className="mt-2 text-sm leading-relaxed text-mist">You need a workspace session to open the dashboard.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <a href="/login" className="btn btn-primary">Sign in <Icon name="arrowRight" size={16} /></a>
          <a href="/register" className="btn btn-outline">Create free account</a>
        </div>
      </CenterCard>
    )
  }

  if (stage === 'error' || !appData || !user) {
    return (
      <CenterCard>
        <span className="mx-auto mb-5 inline-grid h-14 w-14 place-items-center rounded-2xl bg-rose/15 text-rose"><Icon name="refresh" size={26} /></span>
        <h1 className="m-0 font-display text-2xl font-extrabold tracking-tight">Couldn&rsquo;t load your workspace</h1>
        <p className="mt-2 text-sm leading-relaxed text-mist">{loadError || 'Something went wrong while loading your data.'}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button type="button" className="btn btn-primary" onClick={() => setReloadTick(t => t + 1)}><Icon name="refresh" size={16} /> Try again</button>
          <a href="/" className="btn btn-outline">Back to home</a>
        </div>
      </CenterCard>
    )
  }

  const { workspace, plan } = appData
  const pendingCount = appData.testimonials.filter(t => t.status === 'pending').length
  const tabProps = { data: appData, setData, notify, goTab }
  const demoRemaining = workspace.expiresAt ? workspace.expiresAt - Math.max(now, appData.serverNow) : 0

  return (
    <div className="stage-bg min-h-screen">
      {workspace.isDemo && (
        <div className="border-b border-lemon/25 bg-lemon/10 px-4 py-2.5 text-[#ffe9bf] sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 text-[0.82rem]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lemon/20 px-2.5 py-0.5 text-[0.68rem] font-extrabold uppercase tracking-[0.12em] text-lemon"><Icon name="clock" size={12} /> Demo</span>
            <span className="min-w-0 flex-1 leading-snug">
              You are exploring a sample workspace for the fictional <strong className="font-bold">Halcyon Studio</strong>. It expires in {expiryLabel(demoRemaining)} — edit, approve and delete anything freely.
            </span>
            <a href="/register" className="btn btn-primary btn-sm !min-h-8 flex-none">Create a free workspace <Icon name="arrowRight" size={14} /></a>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-line bg-ink/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex items-center gap-3 py-3">
            <a href="/app" className="flex-none no-underline" style={{ color: 'inherit' }} aria-label="Raveproof dashboard"><Logo className="text-[1.05rem]" /></a>
            <span className="hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
            <div className="hidden min-w-0 items-center gap-2 sm:flex">
              <span className="grid h-7 w-7 flex-none place-items-center rounded-lg text-[0.64rem] font-extrabold text-white" style={{ background: workspace.accent }} aria-hidden="true">{workspace.brandName.slice(0, 2).toUpperCase()}</span>
              <span className="truncate text-sm font-bold tracking-tight">{workspace.name}</span>
              <span className="chip chip-grape hidden flex-none !py-0.5 lg:inline-flex">{plan.limits.name}{plan.beta && plan.key !== 'agency' ? ' unlocked · beta' : ''}</span>
            </div>
            <div className="ml-auto flex min-w-0 items-center gap-2">
              <span className="hidden max-w-[220px] truncate text-xs text-mist md:inline" title={user.email}>{user.email}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => void signOut()} disabled={signingOut}>
                <Icon name="logout" size={14} /> <span className="hidden sm:inline">{signingOut ? 'Signing out…' : 'Sign out'}</span>
              </button>
            </div>
          </div>

          <nav className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto px-1 pb-2.5" aria-label="Workspace sections">
            {TABS.map(item => {
              const active = tab === item.key
              return (
                <button
                  key={item.key} type="button" onClick={() => goTab(item.key)} aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-9 flex-none items-center gap-1.5 rounded-full border px-3.5 text-[0.86rem] font-semibold transition-colors ${active ? 'border-rose/45 bg-rose/18 text-white' : 'border-transparent text-mist hover:bg-white/6 hover:text-cream'}`}
                >
                  <Icon name={item.icon} size={15} className={active ? 'text-[#ff9bb2]' : ''} />
                  {item.label}
                  {item.key === 'inbox' && pendingCount > 0 && (
                    <span className="rounded-full bg-lemon px-1.5 py-0.5 text-[0.64rem] font-extrabold leading-none text-ink" aria-label={`${pendingCount} pending`}>{pendingCount}</span>
                  )}
                </button>
              )
            })}
            <span className="ml-auto hidden flex-none items-center gap-1.5 self-center pl-3 text-[0.72rem] text-faint lg:flex">
              <Icon name="shield" size={13} className="text-mint" /> Moderation first · no fake reviews
            </span>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
        {tab === 'inbox' && <InboxTab {...tabProps} />}
        {tab === 'walls' && <WallsTab {...tabProps} />}
        {tab === 'forms' && <FormsTab {...tabProps} />}
        {tab === 'analytics' && <AnalyticsTab {...tabProps} />}
        {tab === 'settings' && <SettingsTab {...tabProps} />}
        {tab === 'upgrade' && <UpgradeTab {...tabProps} userEmail={user.email} />}
      </main>

      <footer className="mx-auto flex max-w-7xl flex-col gap-2 px-4 pb-8 text-xs text-faint sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="m-0">{workspace.brandName} · {formatInt(appData.testimonials.length)} testimonial{appData.testimonials.length === 1 ? '' : 's'} · {appData.walls.length} wall{appData.walls.length === 1 ? '' : 's'} · {appData.forms.length} form{appData.forms.length === 1 ? '' : 's'}</p>
        <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1">
          <a href="/" className="text-mist no-underline hover:text-cream">Landing page</a>
          <span aria-hidden="true">·</span>
          <a href="/embed-demo" target="_blank" rel="noopener noreferrer" className="text-mist no-underline hover:text-cream">Embed demo ↗</a>
          <span aria-hidden="true">·</span>
          <button type="button" className="border-0 bg-transparent p-0 text-mist hover:text-cream" onClick={() => void openDemo()}>{demoBusy ? 'Opening demo…' : 'Open a fresh demo'}</button>
        </p>
      </footer>

      {toastMsg && <div className="toast pop" role="status" aria-live="polite">{toastMsg}</div>}
    </div>
  )
}
