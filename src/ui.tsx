import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './icons'

export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const panelRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusable = () => panelRef.current?.querySelector<HTMLElement>('input:not([type=hidden]), textarea, select, button:not([disabled])')
    focusable()?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); return }
      if (event.key !== 'Tab' || !panelRef.current) return
      const nodes = [...panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled])')]
        .filter(node => node.offsetParent !== null)
      if (nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center overflow-y-auto bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <div ref={panelRef} role="dialog" aria-modal="true" aria-label={title} className={`pop relative my-auto w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} rounded-t-[26px] border border-line bg-panel shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85)] sm:rounded-[26px]`}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 rounded-t-[26px] border-b border-line bg-panel/95 px-5 py-4 backdrop-blur sm:px-7">
          <h2 className="m-0 font-display text-lg font-extrabold tracking-tight">{title}</h2>
          <button type="button" className="btn btn-ghost btn-sm !min-h-9 !w-9 !p-0" onClick={onClose} aria-label="Close dialog">
            <Icon name="x" size={18} />
          </button>
        </div>
        <div className="px-5 py-5 sm:px-7 sm:py-6">{children}</div>
      </div>
    </div>
  )
}

export function Toggle({ checked, onChange, label, hint, disabled = false }: { checked: boolean; onChange: (value: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <label className={`flex items-start gap-3 ${disabled ? 'opacity-60' : 'cursor-pointer'}`}>
      <button
        type="button" role="switch" aria-checked={checked} disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 flex-none rounded-full border transition-colors ${checked ? 'border-rose/60 bg-rose' : 'border-line bg-ink/60'}`}
      >
        <span className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow transition-all ${checked ? 'left-[25px]' : 'left-[3px]'}`} />
      </button>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-cream">{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-relaxed text-faint">{hint}</span>}
      </span>
    </label>
  )
}

export function CopyButton({ text, label = 'Copy', onCopied, className = 'btn btn-outline btn-sm' }: { text: string; label?: string; onCopied?: (ok: boolean) => void; className?: string }) {
  const [copied, setCopied] = useState(false)
  const click = async () => {
    let ok = false
    try {
      await navigator.clipboard.writeText(text)
      ok = true
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      try { ok = document.execCommand('copy') } catch { ok = false }
      area.remove()
    }
    onCopied?.(ok)
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1800) }
  }
  return (
    <button type="button" className={className} onClick={click}>
      <Icon name={copied ? 'check' : 'copy'} size={14} /> {copied ? 'Copied' : label}
    </button>
  )
}

export function EmptyState({ icon, title, children }: { icon: Parameters<typeof Icon>[0]['name']; title: string; children: ReactNode }) {
  return (
    <div className="rounded-[22px] border border-dashed border-line px-6 py-12 text-center">
      <span className="mx-auto mb-4 inline-grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-mist"><Icon name={icon} size={22} /></span>
      <h3 className="m-0 font-display text-lg font-extrabold tracking-tight">{title}</h3>
      <div className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-mist">{children}</div>
    </div>
  )
}
