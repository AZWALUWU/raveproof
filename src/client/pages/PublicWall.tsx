import { useEffect, useState } from 'react'
import { api, type PublicWallData } from '../api/client'
import { Logo } from '../components/icons'
import { WallView, useWallTitle } from '../components/WallView'

export function PublicWall({ slug, navigate }: { slug: string; navigate: (to: string) => void }) {
  const [data, setData] = useState<PublicWallData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setData(null)
    setError('')
    api<PublicWallData>(`/api/public/walls/${encodeURIComponent(slug)}`)
      .then(result => { if (!cancelled) setData(result) })
      .catch(err => { if (!cancelled) setError(err instanceof Error ? err.message : 'This wall could not be loaded.') })
    return () => { cancelled = true }
  }, [slug])

  useWallTitle(data ? `${data.wall.headline} · ${data.brand.name}` : null)

  if (error) {
    return (
      <div className="stage-bg grid min-h-screen place-items-center px-5 py-16">
        <div className="w-full max-w-md text-center">
          <Logo className="mb-8 justify-center text-lg" />
          <div className="card p-8">
            <span className="mx-auto mb-5 inline-grid h-14 w-14 place-items-center rounded-xl bg-rose/10 text-rose"><Icon404 /></span>
            <h1 className="m-0 font-display text-2xl font-semibold">This wall isn&rsquo;t here</h1>
            <p className="mt-2 text-sm leading-relaxed text-mist">{error} The link may have changed, or the wall was unpublished.</p>
            <button type="button" className="btn btn-primary mt-6" onClick={() => navigate('/')}>Create your own wall of love</button>
          </div>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="stage-bg grid min-h-screen place-items-center px-5" aria-busy="true" aria-live="polite">
        <div className="text-center">
          <Logo className="justify-center text-xl" />
          <p className="mt-3 text-sm text-mist">Opening the wall of love…</p>
        </div>
      </div>
    )
  }

  const handleCta = () => {
    fetch(`/api/public/walls/${encodeURIComponent(slug)}/click`, { method: 'POST', keepalive: true }).catch(() => {})
  }

  return (
    <WallView
      wall={data.wall}
      brand={data.brand}
      testimonials={data.testimonials}
      branding={data.branding}
      onCtaClick={handleCta}
    />
  )
}

function Icon404() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 9a3 3 0 1 1 4.5 2.6c-.9.5-1.5 1.1-1.5 2.4" /><path d="M12 18h.01" /><circle cx="12" cy="12" r="10" />
    </svg>
  )
}
