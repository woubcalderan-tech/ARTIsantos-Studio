import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { StorefrontFooter, StorefrontHeader } from '../../components/storefront/navigation'
import { paths } from '../router/paths'

export function StorefrontLayout() {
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
    {import.meta.env.MODE === 'pages' && <aside className="preview-banner">
      <strong>Development preview</strong><Link to={paths.adminDemo}>Admin Central demo</Link>
    </aside>}
    <StorefrontHeader /><main id="main-content" tabIndex={-1} ref={main}><Outlet /></main><StorefrontFooter />
  </div>
}
