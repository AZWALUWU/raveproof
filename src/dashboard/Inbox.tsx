import { useMemo, useState, type FormEvent } from 'react'
import { api, attempt, formatInt, json, timeAgo, type Testimonial, type TestimonialInput } from '../api'
import { MAX_TAGS, limitMessage, parseTags } from '../../shared/board'
import { Icon, Stars } from '../icons'
import { EmptyState, Modal, Toggle } from '../ui'
import { Avatar } from '../WallView'
import type { TabProps } from './shared'

type Filter = 'all' | 'pending' | 'approved' | 'hidden' | 'featured'
type Status = 'pending' | 'approved' | 'hidden'

type Draft = {
  authorName: string; authorRole: string; authorCompany: string; avatarUrl: string; quote: string
  rating: number; videoUrl: string; tags: string; status: Status; featured: boolean
}

const EMPTY_DRAFT: Draft = {
  authorName: '', authorRole: '', authorCompany: '', avatarUrl: '', quote: '',
  rating: 5, videoUrl: '', tags: '', status: 'approved', featured: false,
}

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'featured', label: 'Featured' },
  { key: 'hidden', label: 'Hidden' },
]

function statusChip(status: string): string {
  if (status === 'approved') return 'chip chip-mint'
  if (status === 'pending') return 'chip chip-lemon'
  return 'chip'
}

export function InboxTab({ data, setData, notify, goTab }: TabProps) {
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const pendingCount = data.testimonials.filter(t => t.status === 'pending').length
  const counts = useMemo(() => ({
    all: data.testimonials.length,
    pending: pendingCount,
    approved: data.testimonials.filter(t => t.status === 'approved').length,
    hidden: data.testimonials.filter(t => t.status === 'hidden').length,
    featured: data.testimonials.filter(t => t.featured).length,
  }), [data.testimonials, pendingCount])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return data.testimonials.filter(t => {
      if (filter === 'featured' ? !t.featured : filter !== 'all' && t.status !== filter) return false
      if (!q) return true
      return `${t.authorName} ${t.authorRole} ${t.authorCompany} ${t.quote} ${t.tags}`.toLowerCase().includes(q)
    })
  }, [data.testimonials, filter, query])

  const formTitle = (formId: string | null) => data.forms.find(f => f.id === formId)?.title

  const replace = (next: Testimonial) => {
    setData(prev => ({ ...prev, testimonials: prev.testimonials.map(t => (t.id === next.id ? next : t)) }))
  }

  const patch = async (t: Testimonial, body: { status?: Status; featured?: boolean }, message: string) => {
    setBusyId(t.id)
    const result = await attempt(api<{ testimonial: Testimonial }>(`/api/testimonials/${t.id}`, json('PATCH', body)))
    setBusyId(null)
    if (!result.ok) { notify(result.error); return }
    replace(result.data.testimonial)
    notify(message)
  }

  const remove = async (t: Testimonial) => {
    if (!window.confirm(`Delete the testimonial from ${t.authorName}? This cannot be undone.`)) return
    setBusyId(t.id)
    const result = await attempt(api<{ ok: true }>(`/api/testimonials/${t.id}`, { method: 'DELETE' }))
    setBusyId(null)
    if (!result.ok) { notify(result.error); return }
    setData(prev => ({ ...prev, testimonials: prev.testimonials.filter(item => item.id !== t.id) }))
    notify('Testimonial deleted.')
  }

  const openEdit = (t: Testimonial) => setEditing({
    id: t.id,
    draft: {
      authorName: t.authorName, authorRole: t.authorRole, authorCompany: t.authorCompany, avatarUrl: t.avatarUrl,
      quote: t.quote, rating: t.rating, videoUrl: t.videoUrl, tags: t.tags, status: t.status as Status, featured: t.featured,
    },
  })

  const atLimit = data.testimonials.length >= data.plan.limits.testimonials
  const openCreate = () => {
    if (atLimit) { notify(limitMessage('testimonials', data.plan.key)); return }
    setEditing({ id: null, draft: { ...EMPTY_DRAFT } })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="m-0 font-display text-[1.9rem] font-extrabold tracking-[-0.03em] sm:text-4xl">Inbox</h1>
          <p className="m-0 mt-1.5 text-[0.95rem] leading-relaxed text-mist">
            Every note your customers send lands here first. Approve the keepers and they appear on your published walls.
          </p>
        </div>
        <button type="button" className="btn btn-primary flex-none self-start sm:self-auto" onClick={openCreate}>
          <Icon name="plus" size={17} /> Add testimonial
        </button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter testimonials">
          {FILTERS.map(f => (
            <button
              key={f.key} type="button" onClick={() => setFilter(f.key)} aria-pressed={filter === f.key}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-[0.82rem] font-semibold transition-colors ${filter === f.key ? 'border border-rose/45 bg-rose/18 text-cream' : 'border border-line bg-white/3 text-mist hover:bg-white/7 hover:text-cream'}`}
            >
              {f.label} <span className={`rounded-full px-1.5 py-0.5 text-[0.68rem] font-bold ${filter === f.key ? 'bg-rose/30 text-white' : 'bg-white/8 text-faint'}`}>{counts[f.key]}</span>
            </button>
          ))}
        </div>
        <label className="relative block w-full lg:w-72">
          <span className="sr-only">Search testimonials</span>
          <Icon name="search" size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
          <input type="search" className="input !min-h-10 !rounded-full !pl-10 text-sm" placeholder="Search names, quotes, tags…" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
      </div>

      {data.testimonials.length === 0 ? (
        <EmptyState icon="inbox" title="No testimonials yet">
          <p className="m-0">Share your first form link with a happy customer, or add a note you received by email by hand.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}><Icon name="plus" size={15} /> Add by hand</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => goTab('forms')}>Get my form link</button>
          </div>
        </EmptyState>
      ) : visible.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-line px-6 py-10 text-center text-sm text-mist">
          No {filter === 'all' ? '' : filter} testimonials match {query ? `“${query}”` : 'this view'}.
          <button type="button" className="btn btn-ghost btn-sm ml-2" onClick={() => { setFilter('all'); setQuery('') }}>Clear filters</button>
        </div>
      ) : (
        <ul className="m-0 list-none space-y-3 p-0">
          {visible.map(t => {
            const busy = busyId === t.id
            const sourceLabel = t.source === 'form' ? (formTitle(t.formId) ? `via ${formTitle(t.formId)}` : 'via form') : 'added by hand'
            return (
              <li key={t.id} className={`card p-4 sm:p-5 ${t.status === 'hidden' ? 'opacity-70' : ''}`}>
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="flex items-start gap-3 sm:contents">
                    <Avatar name={t.authorName} url={t.avatarUrl} size={46} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                        <span className="font-bold tracking-tight">{t.authorName}</span>
                        {(t.authorRole || t.authorCompany) && (
                          <span className="text-[0.84rem] text-mist">{[t.authorRole, t.authorCompany].filter(Boolean).join(' · ')}</span>
                        )}
                        <span className={statusChip(t.status)}>{t.status}</span>
                        {t.featured && <span className="chip chip-rose"><Icon name="star" size={11} /> Featured</span>}
                        {t.videoUrl && (
                          <a href={t.videoUrl} target="_blank" rel="noopener noreferrer" className="chip chip-grape no-underline hover:brightness-110">
                            <Icon name="playFill" size={11} /> Video
                          </a>
                        )}
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 text-[0.8rem] text-faint">
                        {t.rating > 0 && <Stars value={t.rating} size={13} className="text-lemon" />}
                        <span>{timeAgo(t.createdAt, data.serverNow)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{sourceLabel}</span>
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 sm:pl-1">
                    <blockquote className="m-0 text-pretty text-[0.97rem] leading-[1.65] text-cream/92">
                      “{t.quote}”
                    </blockquote>
                    {t.tags && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {t.tags.split(',').filter(Boolean).map(tag => <span key={tag} className="chip !text-[0.7rem]">#{tag}</span>)}
                      </div>
                    )}
                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      {t.status !== 'approved' && (
                        <button type="button" className="btn btn-sm border border-mint/35 bg-mint/12 text-[#8ff0c4] hover:bg-mint/20" disabled={busy} onClick={() => patch(t, { status: 'approved' }, 'Approved — it is now live on your walls.')}>
                          <Icon name="check" size={14} /> Approve
                        </button>
                      )}
                      {t.status !== 'pending' && (
                        <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => patch(t, { status: 'pending' }, 'Moved back to pending — hidden from public walls.')}>
                          <Icon name="clock" size={14} /> Unpublish
                        </button>
                      )}
                      <button type="button" className={`btn btn-sm ${t.featured ? 'border border-rose/40 bg-rose/15 text-[#ffb1c4] hover:bg-rose/25' : 'btn-outline'}`} disabled={busy} onClick={() => patch(t, { featured: !t.featured }, t.featured ? 'Removed from featured.' : 'Featured — it now sorts to the top of the wall.')}>
                        <Icon name="star" size={14} /> {t.featured ? 'Unfeature' : 'Feature'}
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm !text-mist hover:!text-cream" disabled={busy} onClick={() => openEdit(t)}>
                        <Icon name="pencil" size={14} /> Edit
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm !text-[#ff9ab2] hover:!bg-rose/10" disabled={busy} onClick={() => remove(t)} aria-label={`Delete testimonial from ${t.authorName}`}>
                        <Icon name="trash" size={14} /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {editing && (
        <TestimonialModal
          data={data}
          editingId={editing.id}
          initial={editing.draft}
          onClose={() => setEditing(null)}
          onSaved={(testimonial, created) => {
            if (created) setData(prev => ({ ...prev, testimonials: [testimonial, ...prev.testimonials] }))
            else replace(testimonial)
            setEditing(null)
            notify(created ? 'Testimonial added.' : 'Testimonial updated.')
          }}
        />
      )}
    </div>
  )
}

function TestimonialModal({ data, editingId, initial, onClose, onSaved }: {
  data: TabProps['data']
  editingId: string | null
  initial: Draft
  onClose: () => void
  onSaved: (testimonial: Testimonial, created: boolean) => void
}) {
  const [draft, setDraft] = useState<Draft>(initial)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft(prev => ({ ...prev, [key]: value }))
  const tags = parseTags(draft.tags)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (saving) return
    setError('')
    if (!draft.authorName.trim()) { setError('Add the customer name.'); return }
    if (draft.quote.trim().length < 10) { setError('Quote should be at least 10 characters.'); return }
    if (draft.videoUrl.trim() && !data.plan.canVideo) { setError(limitMessage('video', data.plan.key)); return }
    const payload: TestimonialInput = {
      authorName: draft.authorName.trim(), authorRole: draft.authorRole.trim(), authorCompany: draft.authorCompany.trim(),
      avatarUrl: draft.avatarUrl.trim(), quote: draft.quote.trim(), rating: draft.rating, videoUrl: draft.videoUrl.trim(),
      tags: draft.tags, status: draft.status, featured: draft.featured,
    }
    setSaving(true)
    const created = editingId === null
    const result = await attempt(api<{ testimonial: Testimonial }>(
      created ? '/api/testimonials' : `/api/testimonials/${editingId}`,
      json(created ? 'POST' : 'PUT', payload),
    ))
    setSaving(false)
    if (!result.ok) { setError(result.error); return }
    onSaved(result.data.testimonial, created)
  }

  return (
    <Modal title={editingId ? 'Edit testimonial' : 'Add a testimonial'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {error && <p role="alert" className="m-0 rounded-xl border border-rose/35 bg-rose/10 px-3.5 py-2.5 text-sm font-semibold text-[#ffb1c4]">{error}</p>}

        <div>
          <label htmlFor="t-quote" className="label">Quote</label>
          <textarea id="t-quote" className="input" rows={4} maxLength={1200} required placeholder="What did the customer say? Paste it exactly as they wrote it." value={draft.quote} onChange={e => set('quote', e.target.value)} />
          <p className="hint flex justify-between"><span>Keep it verbatim — only fix obvious typos.</span><span>{draft.quote.length}/1200</span></p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="t-name" className="label">Name</label>
            <input id="t-name" className="input" maxLength={80} required placeholder="e.g. Maya Kusuma" value={draft.authorName} onChange={e => set('authorName', e.target.value)} />
          </div>
          <div>
            <label htmlFor="t-role" className="label">Role <span className="font-normal normal-case tracking-normal text-faint">(optional)</span></label>
            <input id="t-role" className="input" maxLength={80} placeholder="Founder" value={draft.authorRole} onChange={e => set('authorRole', e.target.value)} />
          </div>
          <div>
            <label htmlFor="t-company" className="label">Company <span className="font-normal normal-case tracking-normal text-faint">(optional)</span></label>
            <input id="t-company" className="input" maxLength={80} placeholder="Bloom & Co." value={draft.authorCompany} onChange={e => set('authorCompany', e.target.value)} />
          </div>
          <div>
            <label htmlFor="t-avatar" className="label">Avatar URL <span className="font-normal normal-case tracking-normal text-faint">(optional)</span></label>
            <input id="t-avatar" className="input" type="url" maxLength={300} placeholder="https://…" value={draft.avatarUrl} onChange={e => set('avatarUrl', e.target.value)} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <fieldset className="m-0 border-0 p-0">
            <legend className="label">Rating</legend>
            <div className="flex items-center gap-1 rounded-xl border border-line bg-ink/40 px-2 py-1.5">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} type="button" onClick={() => set('rating', n)} aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={draft.rating === n} className="rounded-full p-1 transition-transform hover:scale-110" style={{ color: n <= draft.rating ? '#ffd166' : '#5a4e70' }}>
                  <Icon name="star" size={24} />
                </button>
              ))}
              <span className="ml-1 text-sm font-semibold text-mist">{draft.rating}/5</span>
            </div>
          </fieldset>
          <div>
            <label htmlFor="t-status" className="label">Visibility</label>
            <select id="t-status" className="input" value={draft.status} onChange={e => set('status', e.target.value as Status)}>
              <option value="approved">Approved — public</option>
              <option value="pending">Pending — needs review</option>
              <option value="hidden">Hidden — not public</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="t-video" className="label">Video link {!data.plan.canVideo && <span className="chip chip-lemon ml-1 !py-0 !text-[0.62rem]">Pro</span>}</label>
          <input id="t-video" className="input" type="url" maxLength={300} disabled={!data.plan.canVideo} placeholder="https://youtu.be/… or https://vimeo.com/…" value={draft.videoUrl} onChange={e => set('videoUrl', e.target.value)} />
          <p className="hint">{data.plan.canVideo ? 'YouTube or Vimeo links only.' : limitMessage('video', data.plan.key)}</p>
        </div>

        <div>
          <label htmlFor="t-tags" className="label">Tags <span className="font-normal normal-case tracking-normal text-faint">(optional)</span></label>
          <input id="t-tags" className="input" maxLength={300} placeholder="branding, web design, results" value={draft.tags} onChange={e => set('tags', e.target.value)} />
          <p className="hint">{tags.length}/{MAX_TAGS} tags · shown as filter chips on cards. Tags are stored lowercase and sorted.</p>
        </div>

        <div className="rounded-xl border border-line bg-ink/35 px-3.5 py-3">
          <Toggle checked={draft.featured} onChange={value => set('featured', value)} label="Feature this testimonial" hint="Featured notes sort to the top of your wall and get an accent border." />
        </div>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add testimonial'}
            {!saving && <Icon name="check" size={16} />}
          </button>
        </div>
        <p className="m-0 text-center text-xs text-faint">{formatInt(data.testimonials.length)} of {formatInt(data.plan.limits.testimonials)} testimonial slots used on the {data.plan.limits.name} plan.</p>
      </form>
    </Modal>
  )
}
