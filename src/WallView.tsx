import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { DEFAULT_ACCENT } from '../shared/board'
import { Icon, Stars } from './icons'
import { avatarInitials, avatarStyle, type PublicTestimonial, type WallInput } from './api'

export function bestTextOn(hex: string): string {
  const value = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : DEFAULT_ACCENT
  const channel = (i: number) => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  }
  const luminance = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
  const vsWhite = 1.05 / (luminance + 0.05)
  const vsDark = (luminance + 0.05) / 0.056
  return vsDark >= vsWhite ? '#1a101c' : '#ffffff'
}

export function safeAccent(value: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : DEFAULT_ACCENT
}

export function Avatar({ name, url, size = 40 }: { name: string; url?: string; size?: number }) {
  const [broken, setBroken] = useState(false)
  const showImage = Boolean(url) && !broken
  return (
    <span className="wall-avatar" style={{ width: size, height: size, fontSize: size * 0.34, ...avatarStyle(name) }}>
      {showImage
        ? <img src={url} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
        : avatarInitials(name)}
    </span>
  )
}

export function WallCard({ t, showStars, accent }: { t: PublicTestimonial; showStars: boolean; accent: string }) {
  const tags = t.tags ? t.tags.split(',').filter(Boolean) : []
  const onAccent = bestTextOn(accent)
  return (
    <article className={`wall-card ${t.featured ? 'is-featured' : ''}`}>
      {(showStars || tags.length > 0) && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {showStars && t.rating > 0 && <Stars value={t.rating} size={16} className="wall-stars" />}
          {tags.map(tag => <span key={tag} className="wall-chip">{tag}</span>)}
        </div>
      )}
      <blockquote className="wall-quote m-0 text-pretty text-[1.02rem] leading-[1.62]">
        <p className="m-0">“{t.quote}”</p>
      </blockquote>
      <div className="mt-5 flex items-center gap-3">
        <Avatar name={t.authorName} url={t.avatarUrl} />
        <div className="min-w-0 flex-1">
          <p className="m-0 truncate text-[0.95rem] font-bold leading-tight">{t.authorName}</p>
          {(t.authorRole || t.authorCompany) && (
            <p className="m-0 mt-0.5 truncate text-[0.82rem] leading-tight" style={{ color: 'var(--w-muted)' }}>
              {[t.authorRole, t.authorCompany].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
        {t.videoUrl && (
          <a
            className="wall-video-chip" href={t.videoUrl} target="_blank" rel="noopener noreferrer"
            style={{ color: onAccent }} aria-label={`Watch video testimonial from ${t.authorName}`}
          >
            <Icon name="playFill" size={11} /> Video
          </a>
        )}
      </div>
    </article>
  )
}

type WallViewProps = {
  wall: WallInput
  brand: { name: string; logoUrl: string; website?: string }
  testimonials: PublicTestimonial[]
  branding: boolean
  preview?: boolean
  onCtaClick?: () => void
  className?: string
}

export function WallView({ wall, brand, testimonials, branding, preview = false, onCtaClick, className = '' }: WallViewProps) {
  const accent = safeAccent(wall.accent)
  const onAccent = bestTextOn(accent)
  const sorted = useMemo(() => [...testimonials].sort((a, b) => Number(b.featured) - Number(a.featured) || b.createdAt - a.createdAt), [testimonials])
  const style = { '--w-accent': accent } as CSSProperties
  const prevent = (event: { preventDefault: () => void }) => { if (preview) event.preventDefault() }

  return (
    <div className={`rb-wall theme-${wall.theme} ${preview ? 'preview-mode' : ''} ${className}`} style={style}>
      <div className="relative mx-auto w-full max-w-6xl px-5 pb-14 pt-6 sm:px-8 sm:pb-16">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <a href={preview ? undefined : (brand.website || '#')} onClick={prevent} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 no-underline" style={{ color: 'inherit' }}>
            {brand.logoUrl
              ? <img src={brand.logoUrl} alt="" className="h-9 w-9 rounded-xl object-cover" referrerPolicy="no-referrer" />
              : <span className="grid h-9 w-9 place-items-center rounded-xl text-sm font-extrabold" style={{ background: accent, color: onAccent }}>{avatarInitials(brand.name)}</span>}
            <span className="text-[1.02rem] font-bold tracking-tight">{brand.name}</span>
          </a>
          {brand.website && !preview && (
            <a href={brand.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold no-underline opacity-70 transition-opacity hover:opacity-100" style={{ color: 'inherit' }}>
              Visit website <Icon name="arrowUpRight" size={14} />
            </a>
          )}
        </header>

        <section className="pb-12 pt-14 text-center sm:pb-16 sm:pt-20">
          <span className="mx-auto mb-7 flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em]" style={{ background: `color-mix(in srgb, ${accent} 16%, transparent)`, color: 'inherit' }}>
            <Icon name="heart" size={12} style={{ color: accent }} /> Wall of love
          </span>
          <h1 className="wall-headline mx-auto max-w-4xl text-balance text-[2.2rem] font-extrabold leading-[1.04] tracking-[-0.03em] sm:text-5xl lg:text-[3.6rem]">
            {wall.headline}
          </h1>
          {wall.subheadline && (
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed sm:text-lg" style={{ color: 'var(--w-muted)' }}>
              {wall.subheadline}
            </p>
          )}
          {wall.ctaLabel && wall.ctaUrl && (
            <div className="mt-8">
              {preview
                ? <span className="wall-cta" style={{ color: onAccent }}>{wall.ctaLabel} <Icon name="arrowUpRight" size={16} /></span>
                : <a className="wall-cta" href={wall.ctaUrl} target="_blank" rel="noopener noreferrer" style={{ color: onAccent }} onClick={onCtaClick}>{wall.ctaLabel} <Icon name="arrowUpRight" size={16} /></a>}
            </div>
          )}
          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--w-muted)' }}>
            {sorted.length === 0 ? 'Be the first to share a note' : `${sorted.length} ${sorted.length === 1 ? 'note' : 'notes'} from happy customers`}
          </p>
        </section>

        {sorted.length > 0 ? (
          <div className="wall-grid cols-3">
            {sorted.map(t => <WallCard key={t.id} t={t} showStars={wall.showStars} accent={accent} />)}
          </div>
        ) : (
          <div className="mx-auto max-w-md rounded-3xl border border-dashed px-6 py-14 text-center" style={{ borderColor: 'var(--w-line)', color: 'var(--w-muted)' }}>
            <Icon name="quote" size={26} className="mx-auto mb-3 opacity-60" />
            <p className="m-0 text-[0.98rem] leading-relaxed">No testimonials published yet. Approve a few notes in your inbox and they will appear on this wall.</p>
          </div>
        )}

        <footer className="mt-14 flex flex-col items-center gap-4 text-center">
          {wall.footer && <p className="m-0 text-sm" style={{ color: 'var(--w-muted)' }}>{wall.footer}</p>}
          {branding && (preview
            ? <span className="wall-badge"><Icon name="heart" size={13} /> Made with Raveproof</span>
            : <a className="wall-badge" href="/" target="_blank" rel="noopener noreferrer"><Icon name="heart" size={13} /> Made with Raveproof · Create your own wall</a>)}
        </footer>
      </div>
    </div>
  )
}

export function useWallTitle(title: string | null) {
  useEffect(() => {
    if (!title) return
    const previous = document.title
    document.title = title
    return () => { document.title = previous }
  }, [title])
}
