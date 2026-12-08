import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { StorefrontFooter, StorefrontHeader } from '../../components/storefront/navigation'
import { isHomepagePreview, useHomepagePreview } from '../../features/homepage/HomepagePreview'
import type { HomepageRevision } from '../../features/homepage/registry'

export function StorefrontLayout({ demoHref }: { demoHref?: string }) {
  const { pathname, search } = useLocation()
  return import.meta.env.DEV && isHomepagePreview(pathname, search) ? <PreviewLayout /> : <StorefrontSurface demoHref={demoHref} />
}

function PreviewLayout() {
  const revision = useHomepagePreview()
  return <StorefrontSurface revision={revision} />
}

function StorefrontSurface({ revision, demoHref }: { revision?: HomepageRevision; demoHref?: string }) {
  const { pathname } = useLocation()
  const initialPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    if (initialPath.current !== pathname) {
      initialPath.current = pathname
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
  }, [pathname])
  return <div className="storefront">
    <a className="skip-link" href="#main-content">Skip to content</a>
    {import.meta.env.MODE === 'pages' && demoHref && <aside className="preview-banner">
      <strong>Development preview</strong><Link to={demoHref}>Admin Central demo</Link>
    </aside>}
    <StorefrontHeader content={revision?.content.globals} />
    <main id="main-content" tabIndex={-1} ref={main}><Outlet context={revision} /></main>
    <StorefrontFooter content={revision?.content.globals.footer} />
  </div>
}
