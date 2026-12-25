import { useEffect, useState } from 'react'
import { Auth } from './pages/Auth'
import { Dashboard } from './pages/Dashboard'
import { EmbedDemo } from './pages/EmbedDemo'
import { Landing } from './pages/Landing'
import { Privacy, Terms } from './pages/Legal'
import { PublicForm } from './pages/PublicForm'
import { PublicWall } from './pages/PublicWall'
import { Logo } from './components/icons'
import { go } from './lib/nav'

function NotFound() {
  return (
    <div className="stage-bg grid min-h-screen place-items-center px-5 py-16">
      <div className="w-full max-w-md text-center">
        <Logo className="mb-8 justify-center text-lg" />
        <div className="card p-8">
          <p className="eyebrow m-0">404</p>
          <h1 className="m-0 mt-3 font-display text-3xl font-semibold">This page wandered off</h1>
          <p className="mt-3 text-sm leading-relaxed text-mist">The link may be old, or the page was moved. Here are the useful doors instead.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <a href="/" className="btn btn-primary">Home</a>
            <a href="/w/fern-and-field" className="btn btn-outline">Live wall demo</a>
            <a href="/app" className="btn btn-outline">Open app</a>
          </div>
        </div>
      </div>
    </div>
  )
}

export function App() {
  const [loc, setLoc] = useState(() => location.pathname + location.search + location.hash)

  useEffect(() => {
    const sync = () => setLoc(location.pathname + location.search + location.hash)
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target as Element | null
      const anchor = target?.closest?.('a')
      if (!anchor) return
      if ((anchor.getAttribute('target') && anchor.getAttribute('target') !== '_self') || anchor.hasAttribute('download')) return
      const href = anchor.getAttribute('href')
      if (!href || !href.startsWith('/') || href.startsWith('//')) return
      event.preventDefault()
      go(href)
    }
    window.addEventListener('popstate', sync)
    window.addEventListener('rb:navigate', sync)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('rb:navigate', sync)
      document.removeEventListener('click', onClick)
    }
  }, [])

  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0 })
  }, [loc])

  const path = loc.split(/[?#]/)[0].replace(/\/+$/, '') || '/'

  if (path === '/') return <Landing />
  if (path === '/login') return <Auth mode="login" />
  if (path === '/register') return <Auth mode="register" />
  if (path === '/app') return <Dashboard />
  if (path === '/embed-demo') return <EmbedDemo navigate={go} />
  if (path === '/privacy') return <Privacy />
  if (path === '/terms') return <Terms />

  const wallMatch = path.match(/^\/w\/([a-z0-9-]+)$/i)
  if (wallMatch) return <PublicWall slug={wallMatch[1].toLowerCase()} navigate={go} />

  const formMatch = path.match(/^\/c\/([a-z0-9-]+)$/i)
  if (formMatch) return <PublicForm slug={formMatch[1].toLowerCase()} />

  return <NotFound />
}
