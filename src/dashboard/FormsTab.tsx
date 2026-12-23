import { useState } from 'react'
import { isValidSlug, limitMessage, makeSlug } from '../../shared/board'
import { api, attempt, formatInt, json, type AppData, type Form, type FormInput } from '../api'
import { Icon } from '../icons'
import { CopyButton, EmptyState } from '../ui'
import type { TabProps } from './shared'

type Editor = { id: string | null; draft: FormInput; slugTouched: boolean }

function draftForNew(data: AppData): FormInput {
  const brand = data.workspace.brandName
  return {
    title: 'Share your story',
    slug: makeSlug(brand, 'story') || 'share-your-story',
    prompt: `What did you love about working with ${brand}?`,
    intro: 'It takes about a minute. Your words might be featured on our wall of love.',
    thankYou: 'Thank you! Your kind words mean the world to us.',
  }
}

function toDraft(form: Form): FormInput {
  return { title: form.title, slug: form.slug, prompt: form.prompt, intro: form.intro, thankYou: form.thankYou }
}

export function FormsTab({ data, setData, notify, goTab }: TabProps) {
  const [editor, setEditor] = useState<Editor | null>(null)
  const count = data.forms.length
  const limit = data.plan.limits.forms
  const atLimit = count >= limit
  const saved = editor?.id ? data.forms.find(f => f.id === editor.id) ?? null : null

  const openNew = () => {
    if (atLimit) { notify(limitMessage('forms', data.plan.key)); return }
    setEditor({ id: null, draft: draftForNew(data), slugTouched: false })
  }

  const removeForm = async (form: Form) => {
    const submissions = data.testimonials.filter(t => t.formId === form.id).length
    const warning = submissions > 0
      ? `Delete “${form.title}”? Its link stops working immediately. ${submissions} testimonial${submissions === 1 ? '' : 's'} submitted through it stay in your inbox.`
      : `Delete “${form.title}”? Its public link stops working immediately.`
    if (!window.confirm(warning)) return
    const result = await attempt(api<{ ok: true }>(`/api/forms/${form.id}`, { method: 'DELETE' }))
    if (!result.ok) { notify(result.error); return }
    setData(prev => ({ ...prev, forms: prev.forms.filter(f => f.id !== form.id) }))
    if (editor?.id === form.id) setEditor(null)
    notify('Form deleted.')
  }

  if (editor) {
    return (
      <FormEditor
        data={data}
        editor={editor}
        setEditor={setEditor}
        saved={saved}
        onClose={() => setEditor(null)}
        onSaved={form => {
          const created = editor.id === null
          setData(prev => ({ ...prev, forms: created ? [...prev.forms, form] : prev.forms.map(f => (f.id === form.id ? form : f)) }))
          setEditor(null)
          notify(created ? 'Form created — share its link to start collecting.' : 'Form saved.')
        }}
        onDelete={() => { if (saved) void removeForm(saved) }}
        notify={notify}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="m-0 font-display text-[1.9rem] font-extrabold tracking-[-0.03em] sm:text-4xl">Forms</h1>
          <p className="m-0 mt-1.5 max-w-2xl text-[0.95rem] leading-relaxed text-mist">
            Send customers a simple link. They rate you, write a note and optionally add a video link. Every submission lands in your Inbox as pending.
          </p>
        </div>
        <button type="button" className="btn btn-primary flex-none self-start sm:self-auto" onClick={openNew} aria-disabled={atLimit}>
          <Icon name="plus" size={17} /> New form
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm text-mist">
        <span className={`chip ${atLimit ? 'chip-lemon' : ''}`}>{count} of {limit} form{limit === 1 ? '' : 's'} used</span>
        <span className={`chip ${data.plan.canVideo ? 'chip-mint' : 'chip-lemon'}`}>
          <Icon name={data.plan.canVideo ? 'playFill' : 'lock'} size={11} /> Video links {data.plan.canVideo ? 'enabled' : 'locked'}
        </span>
        {atLimit && (
          <button type="button" className="btn btn-ghost btn-sm !text-lemon" onClick={() => goTab('upgrade')}>
            Unlock more forms <Icon name="arrowRight" size={14} />
          </button>
        )}
      </div>

      {data.forms.length === 0 ? (
        <EmptyState icon="form" title="No forms yet">
          <p className="m-0">Create a form, copy its link, and send it to a happy customer. You can add testimonials by hand in the meantime.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" className="btn btn-primary btn-sm" onClick={openNew}><Icon name="plus" size={15} /> Create my first form</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => goTab('inbox')}>Add a note by hand</button>
          </div>
        </EmptyState>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.forms.map(form => {
            const submissions = data.testimonials.filter(t => t.formId === form.id)
            const pending = submissions.filter(t => t.status === 'pending').length
            const url = `${window.location.origin}/c/${form.slug}`
            return (
              <article key={form.id} className="card flex flex-col p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="m-0 truncate font-display text-lg font-extrabold tracking-tight">{form.title}</h2>
                    <a href={`/c/${form.slug}`} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate font-mono text-[0.76rem] text-mist no-underline hover:text-lemon">
                      /c/{form.slug} <Icon name="arrowUpRight" size={12} className="flex-none" />
                    </a>
                  </div>
                  <span className="chip chip-mint flex-none">{formatInt(submissions.length)} received</span>
                </div>

                <div className="mt-4 rounded-2xl border border-line bg-ink/40 p-4">
                  <p className="m-0 text-[0.66rem] font-extrabold uppercase tracking-[0.16em] text-[#ff9bb2]">{form.title}</p>
                  <p className="m-0 mt-1.5 font-serif text-[1.12rem] font-semibold leading-snug tracking-tight text-cream">{form.prompt}</p>
                  {form.intro && <p className="m-0 mt-1.5 text-[0.84rem] leading-relaxed text-mist">{form.intro}</p>}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                  {pending > 0 && <span className="chip chip-lemon">{pending} pending review</span>}
                  <span className="chip">Thank-you: “{form.thankYou.length > 46 ? `${form.thankYou.slice(0, 46)}…` : form.thankYou}”</span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditor({ id: form.id, draft: toDraft(form), slugTouched: true })}>
                    <Icon name="pencil" size={14} /> Edit form
                  </button>
                  <CopyButton text={url} label="Copy form link" onCopied={ok => notify(ok ? 'Form link copied — send it to a happy customer.' : 'Could not copy the link.')} />
                  <a href={`/c/${form.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">Preview <Icon name="arrowUpRight" size={14} /></a>
                  {pending > 0 && (
                    <button type="button" className="btn btn-ghost btn-sm !text-lemon" onClick={() => goTab('inbox')}>Review notes</button>
                  )}
                  <button type="button" className="btn btn-ghost btn-sm ml-auto !text-[#ff9ab2] hover:!bg-rose/10" onClick={() => void removeForm(form)} aria-label={`Delete form ${form.title}`}><Icon name="trash" size={15} /></button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

function FormEditor({ data, editor, setEditor, saved, onClose, onSaved, onDelete, notify }: {
  data: AppData
  editor: Editor
  setEditor: (updater: (prev: Editor | null) => Editor | null) => void
  saved: Form | null
  onClose: () => void
  onSaved: (form: Form) => void
  onDelete: () => void
  notify: (message: string) => void
}) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const d = editor.draft
  const set = <K extends keyof FormInput>(key: K, value: FormInput[K]) => setEditor(prev => (prev ? { ...prev, draft: { ...prev.draft, [key]: value } } : prev))
  const origin = window.location.origin
  const brand = data.workspace.brandName

  const submit = async () => {
    if (saving) return
    setError('')
    if (d.title.trim().length < 2) { setError('Give the form a title.'); return }
    if (!isValidSlug(d.slug)) { setError('Form link needs 3–40 lowercase letters, numbers or dashes, starting and ending with a letter or number.'); return }
    if (d.prompt.trim().length < 4) { setError('Write the question you want answered (at least 4 characters).'); return }
    if (d.thankYou.trim().length < 2) { setError('Add a short thank-you message.'); return }
    setSaving(true)
    const created = editor.id === null
    const result = await attempt(api<{ form: Form }>(created ? '/api/forms' : `/api/forms/${editor.id}`, json(created ? 'POST' : 'PUT', d)))
    setSaving(false)
    if (!result.ok) { setError(result.error); return }
    onSaved(result.data.form)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <button type="button" className="btn btn-ghost btn-sm -ml-2 mb-1 !text-mist" onClick={onClose}>← All forms</button>
          <h1 className="m-0 font-display text-[1.8rem] font-extrabold tracking-[-0.03em] sm:text-[2.1rem]">{editor.id ? 'Edit form' : 'New form'}</h1>
          <p className="m-0 mt-1 text-sm text-mist">This is what customers see when they open your form link.</p>
        </div>
        {saved && (
          <div className="flex flex-wrap gap-2">
            <CopyButton text={`${origin}/c/${saved.slug}`} label="Copy form link" onCopied={ok => notify(ok ? 'Form link copied.' : 'Could not copy the link.')} />
            <a href={`/c/${saved.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">Open form <Icon name="arrowUpRight" size={14} /></a>
          </div>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="card min-w-0 space-y-5 p-5 sm:p-6">
          {error && <p role="alert" className="m-0 rounded-xl border border-rose/35 bg-rose/10 px-3.5 py-2.5 text-sm font-semibold text-[#ffb1c4]">{error}</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="f-title" className="label">Form title <span className="font-normal normal-case tracking-normal text-faint">(shown on the form)</span></label>
              <input id="f-title" className="input" maxLength={80} placeholder="Share your story" value={d.title} onChange={e => set('title', e.target.value)} />
            </div>
            <div>
              <label htmlFor="f-slug" className="label">Public link</label>
              <div className="flex items-center gap-1.5">
                <span className="hidden flex-none font-mono text-xs text-faint sm:inline">/c/</span>
                <input
                  id="f-slug" className="input font-mono text-[0.86rem]" maxLength={40} placeholder="your-story" value={d.slug}
                  aria-invalid={d.slug.length > 0 && !isValidSlug(d.slug)}
                  onChange={e => setEditor(prev => (prev ? { ...prev, slugTouched: true, draft: { ...prev.draft, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') } } : prev))}
                />
              </div>
              <p className="hint">{d.slug && isValidSlug(d.slug) ? `${origin}/c/${d.slug}` : '3–40 characters: a–z, 0–9 and dashes.'}</p>
            </div>
          </div>

          <div>
            <label htmlFor="f-prompt" className="label">Question</label>
            <input id="f-prompt" className="input" maxLength={160} placeholder={`What did you love about working with ${brand}?`} value={d.prompt} onChange={e => set('prompt', e.target.value)} />
            <p className="hint">The big serif headline on the form. {d.prompt.length}/160</p>
          </div>

          <div>
            <label htmlFor="f-intro" className="label">Intro line <span className="font-normal normal-case tracking-normal text-faint">(optional)</span></label>
            <textarea id="f-intro" className="input !min-h-[74px]" rows={2} maxLength={240} placeholder="It takes about a minute. Your words might be featured on our wall of love." value={d.intro} onChange={e => set('intro', e.target.value)} />
          </div>

          <div>
            <label htmlFor="f-thank" className="label">Thank-you message</label>
            <textarea id="f-thank" className="input !min-h-[74px]" rows={2} maxLength={240} placeholder="Thank you! Your kind words mean the world to us." value={d.thankYou} onChange={e => set('thankYou', e.target.value)} />
            <p className="hint">Shown right after someone sends their note, and used as the form&apos;s public description.</p>
          </div>

          <div className="rounded-2xl border border-line bg-ink/35 p-4 text-[0.84rem] leading-relaxed text-mist">
            <p className="m-0"><strong className="text-cream">Video links:</strong> {data.plan.canVideo ? 'ON — customers can attach a YouTube or Vimeo link to their note.' : 'OFF on your current plan — upgrade to let customers attach a YouTube or Vimeo link.'}</p>
            <p className="m-0 mt-1.5">Every submission is stored as <em>pending</em> and never appears on a wall until you approve it. A hidden honeypot field and per-connection throttling keep bots out.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-5">
            <button type="button" className="btn btn-primary" onClick={submit} disabled={saving}>
              {saving ? 'Saving…' : editor.id ? 'Save form' : 'Create form'}
              {!saving && <Icon name="check" size={16} />}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            {saved && <button type="button" className="btn btn-danger btn-sm ml-auto" onClick={onDelete}><Icon name="trash" size={14} /> Delete form</button>}
          </div>
        </div>

        <div className="min-w-0 xl:sticky xl:top-24 xl:self-start">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-line bg-black/20 px-4 py-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-mist"><Icon name="eye" size={14} /> Form preview</span>
              <span className="text-[0.72rem] text-faint">What customers see</span>
            </div>
            <div className="bg-[#fbf6ef] px-5 py-8 text-center text-[#1d1620] sm:px-8">
              <div className="mx-auto mb-6 flex max-w-sm items-center justify-between gap-2 text-left">
                <span className="inline-flex items-center gap-2 text-[0.82rem] font-bold">
                  {data.workspace.logoUrl
                    ? <img src={data.workspace.logoUrl} alt="" className="h-7 w-7 rounded-lg object-cover" />
                    : <span className="grid h-7 w-7 place-items-center rounded-lg text-[0.68rem] font-extrabold" style={{ background: data.workspace.accent, color: '#fff' }}>{brand.charAt(0).toUpperCase()}</span>}
                  {brand}
                </span>
                <span className="rounded-full border border-[#e3d6c8] bg-white/70 px-2.5 py-1 text-[0.62rem] font-semibold text-[#6c6173]">Testimonial form</span>
              </div>
              <p className="m-0 text-[0.66rem] font-extrabold uppercase tracking-[0.16em]" style={{ color: data.workspace.accent }}>{d.title || 'Share your story'}</p>
              <p className="mx-auto mt-2.5 max-w-sm text-balance font-serif text-[1.55rem] font-semibold leading-[1.15] tracking-tight">{d.prompt || 'What did you love about working with us?'}</p>
              {d.intro && <p className="mx-auto mt-2.5 max-w-xs text-[0.82rem] leading-relaxed text-[#6c6173]">{d.intro}</p>}
              <div className="mx-auto mt-5 max-w-sm rounded-2xl border border-[#eadfd3] bg-white p-4 text-left shadow-[0_20px_40px_-32px_rgba(60,40,20,0.45)]">
                <div className="flex items-center justify-center gap-1 text-[#f0a11a]" aria-hidden="true">{[1, 2, 3, 4, 5].map(n => <Icon key={n} name="star" size={22} />)}</div>
                <p className="m-0 mt-2 text-center text-[0.66rem] font-semibold text-[#8b7f93]">5 out of 5 stars</p>
                <div className="mt-4 h-[62px] rounded-xl border border-[#e6dacd] bg-[#fdfbf8] px-3 py-2 text-[0.74rem] text-[#9a8c85]">What did you love? What changed for you?</div>
                <div className="mt-2.5 h-9 rounded-xl border border-[#e6dacd] bg-[#fdfbf8] px-3 py-2 text-[0.74rem] text-[#9a8c85]">Your name</div>
                <div className="mt-3 rounded-full py-2 text-center text-[0.76rem] font-extrabold" style={{ background: data.workspace.accent, color: '#fff' }}>Send my testimonial</div>
              </div>
              <div className="mx-auto mt-5 max-w-sm rounded-2xl border border-dashed border-[#d9ccbc] bg-white/55 px-4 py-3 text-left">
                <p className="m-0 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-[#9a8c85]">After they submit</p>
                <p className="m-0 mt-1 text-[0.84rem] leading-snug text-[#3d3345]">“{d.thankYou || 'Thank you!'}”</p>
              </div>
            </div>
          </div>
          <p className="mt-2.5 text-center text-xs text-faint">The real form uses your workspace accent and logo, and adds the video field only when enabled.</p>
        </div>
      </div>
    </div>
  )
}
