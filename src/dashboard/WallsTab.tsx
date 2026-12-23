import { useState, type CSSProperties } from 'react'
import { DEFAULT_ACCENT, PLANS, WALL_THEMES, isValidSlug, limitMessage, makeSlug, type ThemeKey } from '../../shared/board'
import { api, attempt, json, type AppData, type PublicTestimonial, type Wall, type WallInput } from '../api'
import { Icon } from '../icons'
import { bestTextOn, safeAccent, WallView } from '../WallView'
import { CopyButton, EmptyState, Toggle } from '../ui'
import { WALL_THEME_LABEL, type TabProps } from './shared'

const ACCENT_PRESETS = ['#FF3D6E', '#FF8A3D', '#FFD166', '#3DDC97', '#38BDF8', '#8B5CF6', '#C96F4A', '#1D1620']

type Editor = { id: string | null; draft: WallInput; slugTouched: boolean }

function draftForNew(data: AppData): WallInput {
  const brand = data.workspace.brandName
  return {
    title: 'Wall of Love',
    slug: makeSlug(brand, 'love') || 'wall-of-love',
    headline: `Why customers love ${brand}`,
    subheadline: 'Real notes from people we have had the joy of working with.',
    theme: 'light',
    accent: data.workspace.accent || DEFAULT_ACCENT,
    showStars: true,
    ctaLabel: '',
    ctaUrl: '',
    footer: `${brand} · Customer stories`,
    hideBranding: false,
  }
}

function toDraft(wall: Wall): WallInput {
  return {
    title: wall.title, slug: wall.slug, headline: wall.headline, subheadline: wall.subheadline, theme: wall.theme,
    accent: wall.accent, showStars: wall.showStars, ctaLabel: wall.ctaLabel, ctaUrl: wall.ctaUrl, footer: wall.footer,
    hideBranding: wall.hideBranding,
  }
}

function embedSnippet(slug: string): string {
  const origin = window.location.origin
  return `<div data-raveproof="${slug}"></div>\n<script src="${origin}/embed.js" async></script>`
}

export function WallsTab({ data, setData, notify, goTab }: TabProps) {
  const [editor, setEditor] = useState<Editor | null>(null)

  const count = data.walls.length
  const limit = data.plan.limits.walls
  const atLimit = count >= limit
  const saved = editor?.id ? data.walls.find(w => w.id === editor.id) ?? null : null

  const openNew = () => {
    if (atLimit) { notify(limitMessage('walls', data.plan.key)); return }
    setEditor({ id: null, draft: draftForNew(data), slugTouched: false })
  }

  const openEdit = (wall: Wall) => setEditor({ id: wall.id, draft: toDraft(wall), slugTouched: true })

  const removeWall = async (wall: Wall) => {
    if (!window.confirm(`Delete “${wall.title}”? Its public link /w/${wall.slug} will stop working immediately.`)) return
    const result = await attempt(api<{ ok: true }>(`/api/walls/${wall.id}`, { method: 'DELETE' }))
    if (!result.ok) { notify(result.error); return }
    setData(prev => ({ ...prev, walls: prev.walls.filter(w => w.id !== wall.id) }))
    if (editor?.id === wall.id) setEditor(null)
    notify('Wall deleted.')
  }

  if (editor) {
    return (
      <WallEditor
        data={data}
        editor={editor}
        setEditor={setEditor}
        saved={saved}
        onClose={() => setEditor(null)}
        onSaved={wall => {
          const created = editor.id === null
          setData(prev => ({ ...prev, walls: created ? [...prev.walls, wall] : prev.walls.map(w => (w.id === wall.id ? wall : w)) }))
          setEditor(null)
          notify(created ? 'Wall created — it is live at its link now.' : 'Wall saved.')
        }}
        onDelete={() => { if (saved) void removeWall(saved) }}
        notify={notify}
        goTab={goTab}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="m-0 font-display text-[1.9rem] font-extrabold tracking-[-0.03em] sm:text-4xl">Walls of love</h1>
          <p className="m-0 mt-1.5 max-w-2xl text-[0.95rem] leading-relaxed text-mist">
            A wall is a public page and an embeddable widget built from your approved testimonials. Pick a theme, make it yours, then share the link or paste the snippet.
          </p>
        </div>
        <button type="button" className="btn btn-primary flex-none self-start sm:self-auto" onClick={openNew} aria-disabled={atLimit}>
          <Icon name="plus" size={17} /> New wall
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm text-mist">
        <span className={`chip ${atLimit ? 'chip-lemon' : ''}`}>{count} of {limit} wall{limit === 1 ? '' : 's'} used</span>
        <span className="chip chip-grape">{data.plan.limits.name} features active{data.plan.beta ? ' · beta' : ''}</span>
        {atLimit && (
          <button type="button" className="btn btn-ghost btn-sm !text-lemon" onClick={() => goTab('upgrade')}>
            Unlock more walls <Icon name="arrowRight" size={14} />
          </button>
        )}
      </div>

      {data.walls.length === 0 ? (
        <EmptyState icon="wall" title="No walls yet">
          <p className="m-0">Build your first wall of love from the notes you have approved. It takes about a minute — and you can change anything later.</p>
          <button type="button" className="btn btn-primary btn-sm mt-4" onClick={openNew}><Icon name="plus" size={15} /> Create my first wall</button>
        </EmptyState>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.walls.map(wall => (
            <WallCard key={wall.id} wall={wall} onEdit={() => openEdit(wall)} onDelete={() => void removeWall(wall)} notify={notify} />
          ))}
        </div>
      )}

      <div className="card-soft flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="m-0 text-sm font-bold">Want the snippets on your own site?</p>
          <p className="m-0 mt-1 text-[0.86rem] leading-relaxed text-mist">Every wall has a copy-paste embed. See it working inside a fictional storefront on the embed demo page.</p>
        </div>
        <a href="/embed-demo" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm flex-none">Open embed demo <Icon name="arrowUpRight" size={14} /></a>
      </div>
    </div>
  )
}

function WallCard({ wall, onEdit, onDelete, notify }: { wall: Wall; onEdit: () => void; onDelete: () => void; notify: (message: string) => void }) {
  const origin = window.location.origin
  const url = `${origin}/w/${wall.slug}`
  const accent = safeAccent(wall.accent)
  const onAccent = bestTextOn(accent)
  const style = { '--thumb-accent': accent } as CSSProperties
  return (
    <article className="card flex flex-col p-4 sm:p-5">
      <div className={`wall-thumb theme-${wall.theme}`} style={style} aria-hidden="true">
        <div className="wt-card">“A note from a happy customer lives here.”</div>
        <span className="wt-eyebrow">Wall of love</span>
        <strong className="wt-title">{wall.headline}</strong>
        <div className="wt-row">
          <span className="wt-pill" style={{ background: accent, color: onAccent }}>{wall.ctaLabel || wall.title}</span>
          <span className="wt-dot" />
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="m-0 truncate font-display text-lg font-extrabold tracking-tight">{wall.title}</h2>
          <a href={`/w/${wall.slug}`} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate font-mono text-[0.76rem] text-mist no-underline hover:text-lemon">
            /w/{wall.slug} <Icon name="arrowUpRight" size={12} className="flex-none" />
          </a>
        </div>
        <span className="chip chip-lemon flex-none">{WALL_THEME_LABEL[wall.theme] ?? wall.theme}</span>
      </div>

      <p className="m-0 mt-2 line-clamp-2 text-[0.88rem] leading-relaxed text-mist">{wall.subheadline || wall.headline}</p>

      <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
        {wall.ctaLabel ? <span className="chip chip-mint"><Icon name="bolt" size={11} /> Button: {wall.ctaLabel}</span> : <span className="chip">No button</span>}
        {wall.showStars && <span className="chip"><Icon name="star" size={11} /> Stars on</span>}
        {wall.hideBranding && <span className="chip chip-grape">Branding hidden</span>}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <button type="button" className="btn btn-primary btn-sm" onClick={onEdit}><Icon name="pencil" size={14} /> Edit &amp; preview</button>
        <CopyButton text={url} label="Copy link" onCopied={ok => notify(ok ? 'Wall link copied.' : 'Could not copy — select the link on the card instead.')} />
        <CopyButton text={embedSnippet(wall.slug)} label="Copy embed" onCopied={ok => notify(ok ? 'Embed snippet copied. Paste it before </body>.' : 'Could not copy the snippet.')} />
        <a href={`/w/${wall.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">Open <Icon name="arrowUpRight" size={14} /></a>
        <button type="button" className="btn btn-ghost btn-sm ml-auto !text-[#ff9ab2] hover:!bg-rose/10" onClick={onDelete} aria-label={`Delete wall ${wall.title}`}><Icon name="trash" size={15} /></button>
      </div>
    </article>
  )
}

function WallEditor({ data, editor, setEditor, saved, onClose, onSaved, onDelete, notify, goTab }: {
  data: AppData
  editor: Editor
  setEditor: (updater: (prev: Editor | null) => Editor | null) => void
  saved: Wall | null
  onClose: () => void
  onSaved: (wall: Wall) => void
  onDelete: () => void
  notify: (message: string) => void
  goTab: TabProps['goTab']
}) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const d = editor.draft
  const set = <K extends keyof WallInput>(key: K, value: WallInput[K]) => setEditor(prev => (prev ? { ...prev, draft: { ...prev.draft, [key]: value } } : prev))
  const themeUnlocked = data.plan.limits.themes.includes(d.theme)
  const origin = window.location.origin

  const previewTestimonials: PublicTestimonial[] = data.testimonials
    .filter(t => t.status === 'approved')
    .map(t => ({ id: t.id, authorName: t.authorName, authorRole: t.authorRole, authorCompany: t.authorCompany, avatarUrl: t.avatarUrl, quote: t.quote, rating: t.rating, videoUrl: t.videoUrl, featured: t.featured, tags: t.tags, createdAt: t.createdAt }))

  const submit = async () => {
    if (saving) return
    setError('')
    if (d.title.trim().length < 2) { setError('Give the wall a title of at least 2 characters.'); return }
    if (!isValidSlug(d.slug)) { setError('Wall link needs 3–40 lowercase letters, numbers or dashes, starting and ending with a letter or number.'); return }
    if (d.headline.trim().length < 2) { setError('Add a headline for the wall.'); return }
    if ((d.ctaLabel.trim() && !d.ctaUrl.trim()) || (!d.ctaLabel.trim() && d.ctaUrl.trim())) { setError('Add both a button label and a button link, or leave both empty.'); return }
    setSaving(true)
    const created = editor.id === null
    const result = await attempt(api<{ wall: Wall }>(created ? '/api/walls' : `/api/walls/${editor.id}`, json(created ? 'POST' : 'PUT', d)))
    setSaving(false)
    if (!result.ok) { setError(result.error); return }
    onSaved(result.data.wall)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <button type="button" className="btn btn-ghost btn-sm -ml-2 mb-1 !text-mist" onClick={onClose}>← All walls</button>
          <h1 className="m-0 font-display text-[1.8rem] font-extrabold tracking-[-0.03em] sm:text-[2.1rem]">{editor.id ? 'Edit wall' : 'New wall'}</h1>
          <p className="m-0 mt-1 text-sm text-mist">Changes show in the live preview as you type. Save to publish them.</p>
        </div>
        {saved && (
          <div className="flex flex-wrap gap-2">
            <CopyButton text={`${origin}/w/${saved.slug}`} label="Copy wall link" onCopied={ok => notify(ok ? 'Wall link copied.' : 'Could not copy the link.')} />
            <a href={`/w/${saved.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">Open live wall <Icon name="arrowUpRight" size={14} /></a>
          </div>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.06fr)]">
        <div className="card min-w-0 space-y-5 p-5 sm:p-6">
          {error && <p role="alert" className="m-0 rounded-xl border border-rose/35 bg-rose/10 px-3.5 py-2.5 text-sm font-semibold text-[#ffb1c4]">{error}</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="w-title" className="label">Wall title <span className="font-normal normal-case tracking-normal text-faint">(internal)</span></label>
              <input
                id="w-title" className="input" maxLength={80} placeholder="Wall of Love" value={d.title}
                onChange={e => {
                  const title = e.target.value
                  setEditor(prev => {
                    if (!prev) return prev
                    const nextSlug = prev.slugTouched ? prev.draft.slug : (makeSlug(title, '') || prev.draft.slug)
                    return { ...prev, slugTouched: prev.slugTouched, draft: { ...prev.draft, title, slug: nextSlug } }
                  })
                }}
              />
            </div>
            <div>
              <label htmlFor="w-slug" className="label">Public link</label>
              <div className="flex items-center gap-1.5">
                <span className="hidden flex-none font-mono text-xs text-faint sm:inline">/w/</span>
                <input
                  id="w-slug" className="input font-mono text-[0.86rem]" maxLength={40} placeholder="your-wall" value={d.slug}
                  aria-invalid={d.slug.length > 0 && !isValidSlug(d.slug)} aria-describedby="w-slug-hint"
                  onChange={e => setEditor(prev => (prev ? { ...prev, slugTouched: true, draft: { ...prev.draft, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') } } : prev))}
                />
              </div>
              <p id="w-slug-hint" className="hint">{d.slug && isValidSlug(d.slug) ? `${origin}/w/${d.slug}` : '3–40 characters: a–z, 0–9 and dashes.'}</p>
            </div>
          </div>

          <div>
            <label htmlFor="w-headline" className="label">Headline</label>
            <input id="w-headline" className="input" maxLength={120} placeholder="Why customers love working with us" value={d.headline} onChange={e => set('headline', e.target.value)} />
            <p className="hint">The big line at the top of the wall · {d.headline.length}/120</p>
          </div>

          <div>
            <label htmlFor="w-sub" className="label">Subheadline <span className="font-normal normal-case tracking-normal text-faint">(optional)</span></label>
            <textarea id="w-sub" className="input !min-h-[74px]" maxLength={240} rows={2} placeholder="One or two sentences that set the scene." value={d.subheadline} onChange={e => set('subheadline', e.target.value)} />
          </div>

          <fieldset className="m-0 border-0 p-0">
            <legend className="label">Theme</legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {WALL_THEMES.map(theme => {
                const locked = !data.plan.limits.themes.includes(theme.key)
                const active = d.theme === theme.key
                return (
                  <button
                    key={theme.key} type="button" disabled={locked} aria-pressed={active}
                    onClick={() => set('theme', theme.key as ThemeKey)}
                    className={`relative rounded-2xl border p-3.5 text-left transition-colors ${active ? 'border-rose/70 bg-rose/12' : 'border-line bg-white/3 hover:bg-white/6'} ${locked ? 'cursor-not-allowed opacity-55' : ''}`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{theme.label}</span>
                      {locked
                        ? <span className="chip chip-lemon !py-0 !text-[0.64rem]"><Icon name="lock" size={10} /> {PLANS[theme.plan].name}</span>
                        : active ? <Icon name="check" size={16} className="text-rose" /> : null}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-mist">{theme.blurb}</span>
                  </button>
                )
              })}
            </div>
            {!themeUnlocked && <p className="hint text-[#ffb1c4]">{limitMessage('theme', data.plan.key, d.theme)}</p>}
          </fieldset>

          <div>
            <span className="label">Accent colour</span>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_PRESETS.map(preset => (
                <button
                  key={preset} type="button" aria-label={`Use accent ${preset}`} aria-pressed={d.accent.toUpperCase() === preset}
                  onClick={() => set('accent', preset)}
                  className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-110 ${d.accent.toUpperCase() === preset ? 'border-white shadow-[0_0_0_3px_rgba(255,255,255,0.16)]' : 'border-white/15'}`}
                  style={{ background: preset }}
                />
              ))}
              <label className="relative inline-flex h-9 items-center gap-2 rounded-full border border-line bg-ink/40 pl-1.5 pr-3 text-xs font-semibold text-mist">
                <input type="color" aria-label="Pick a custom accent colour" className="h-6 w-7 cursor-pointer rounded-full border-0 bg-transparent p-0" value={/^#[0-9a-fA-F]{6}$/.test(d.accent) ? d.accent : '#FF3D6E'} onChange={e => set('accent', e.target.value.toUpperCase())} />
                Custom
              </label>
              <input
                type="text" aria-label="Accent hex code" className="input !min-h-9 !w-[104px] !rounded-full text-center font-mono text-xs uppercase" maxLength={7} value={d.accent}
                onChange={e => set('accent', e.target.value.toUpperCase())} placeholder="#FF3D6E" spellCheck={false}
              />
            </div>
            {!/^#[0-9a-fA-F]{6}$/.test(d.accent) && <p className="hint text-[#ffb1c4]">Use a 6-digit hex colour like #FF3D6E. Preview falls back to rose until fixed.</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="w-cta-label" className="label">Button label <span className="font-normal normal-case tracking-normal text-faint">(optional)</span></label>
              <input id="w-cta-label" className="input" maxLength={40} placeholder="Book a call" value={d.ctaLabel} onChange={e => set('ctaLabel', e.target.value)} />
            </div>
            <div>
              <label htmlFor="w-cta-url" className="label">Button link</label>
              <input id="w-cta-url" className="input" type="url" maxLength={300} placeholder="https://yoursite.com/contact" value={d.ctaUrl} onChange={e => set('ctaUrl', e.target.value)} />
            </div>
          </div>
          <p className="hint -mt-3">Add both to show a button under the wall header. Clicks are counted in Analytics. Leave both empty for no button.</p>

          <div>
            <label htmlFor="w-footer" className="label">Footer line <span className="font-normal normal-case tracking-normal text-faint">(optional)</span></label>
            <input id="w-footer" className="input" maxLength={200} placeholder="Your Brand · Customer stories" value={d.footer} onChange={e => set('footer', e.target.value)} />
          </div>

          <div className="grid gap-3 rounded-2xl border border-line bg-ink/35 p-4 sm:grid-cols-2">
            <Toggle checked={d.showStars} onChange={value => set('showStars', value)} label="Show star ratings" hint="Hide stars if you collect notes without numbers." />
            <Toggle
              checked={d.hideBranding && data.plan.canHideBranding}
              disabled={!data.plan.canHideBranding}
              onChange={value => set('hideBranding', value)}
              label="Hide Raveproof branding"
              hint={data.plan.canHideBranding ? 'Removes the small “Made with Raveproof” badge from the wall and widget.' : limitMessage('branding', data.plan.key)}
            />
          </div>

          {saved && (
            <div className="rounded-2xl border border-line bg-ink/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold">Embed snippet</span>
                <CopyButton text={embedSnippet(saved.slug)} label="Copy embed" onCopied={ok => notify(ok ? 'Embed snippet copied.' : 'Could not copy the snippet.')} />
              </div>
              <pre className="m-0 mt-2.5 overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-line bg-black/35 p-3 font-mono text-[0.72rem] leading-relaxed text-[#ffd9c2]">{embedSnippet(saved.slug)}</pre>
              <p className="hint">Paste it wherever the wall should appear. The widget reads the wall&apos;s saved settings, so save changes before refreshing your site.</p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-5">
            <button type="button" className="btn btn-primary" onClick={submit} disabled={saving}>
              {saving ? 'Saving…' : editor.id ? 'Save wall' : 'Create wall'}
              {!saving && <Icon name="check" size={16} />}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            {saved && (
              <button type="button" className="btn btn-danger btn-sm ml-auto" onClick={onDelete}><Icon name="trash" size={14} /> Delete wall</button>
            )}
          </div>
        </div>

        <div className="min-w-0 xl:sticky xl:top-24 xl:self-start">
          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-black/20 px-4 py-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-mist"><Icon name="eye" size={14} /> Live preview</span>
              <span className="text-[0.72rem] text-faint">Shows your approved testimonials ({previewTestimonials.length})</span>
            </div>
            <div className="max-h-[640px] overflow-y-auto">
              <WallView
                wall={d}
                brand={{ name: data.workspace.brandName, logoUrl: data.workspace.logoUrl, website: data.workspace.website }}
                testimonials={previewTestimonials}
                branding={!(d.hideBranding && data.plan.canHideBranding)}
                preview
                className="!min-h-0"
              />
            </div>
          </div>
          <p className="mt-2.5 text-center text-xs text-faint">
            The live wall loads your saved wall and all approved notes.{' '}
            {previewTestimonials.length === 0 && (
              <button type="button" className="font-semibold text-lemon underline underline-offset-2" onClick={() => goTab('inbox')}>Approve some testimonials to fill it →</button>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
