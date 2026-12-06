import { useEffect, useRef, type RefObject } from 'react'
import { Link, Outlet, useLoaderData, useLocation, useRevalidator } from 'react-router-dom'
import { Layers3 } from 'lucide-react'
import { AdminSidebar, AdminTopbar } from '../../components/admin/navigation'
import { Button, ButtonLink, ErrorState, PageTitle } from '../../components/ui/primitives'
import { demoSession } from '../providers/demo-session'
import { paths } from '../router/paths'

function useWorkspaceFocus(active: boolean) {
  const { pathname } = useLocation()
  const previousView = useRef({ pathname, active })
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    if (previousView.current.pathname !== pathname || previousView.current.active !== active) {
      previousView.current = { pathname, active }
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
  }, [pathname, active])
  return main
}

function AdminWorkspace({ main, endSession }: { main: RefObject<HTMLElement | null>; endSession?: () => void }) {
  const readOnly = !endSession
  return <div className="admin-layout">
    <a className="skip-link" href="#admin-main">Skip to workspace</a>
    <AdminSidebar endSession={endSession} />
    <div className="admin-content">
      {readOnly && <aside className="preview-banner"><strong>Development preview</strong><span>Read-only Admin Central demo with fictional data</span></aside>}
      <AdminTopbar readOnly={readOnly} />
      <main id="admin-main" tabIndex={-1} ref={main} className="admin-workspace"><Outlet /></main>
    </div>
  </div>
}

export function AdminLayout() {
  const { active, available } = useLoaderData<{ active: boolean; available: boolean }>()
  const { revalidate } = useRevalidator()
  const main = useWorkspaceFocus(active)
  if (!active) {
    return <main className="admin-access" tabIndex={-1} ref={main}>
      <PageTitle title="Admin Central" />
      <section className="card"><Layers3 size={28} aria-hidden="true" /><h1>Admin Central</h1>
        {import.meta.env.DEV && available ? <>
          <p>Open a development-only mock admin session to review this workspace with fictional sample data.</p>
          <Button onClick={() => { demoSession.start(); void revalidate() }}>Start development demo</Button>
        </> : <p>Administrative access is unavailable.</p>}
        <Link to={paths.home}>Return to storefront</Link>
      </section>
    </main>
  }
  return <AdminWorkspace main={main} endSession={() => { demoSession.end(); void revalidate() }} />
}

export function AdminDemoLayout() {
  const main = useWorkspaceFocus(true)
  return <AdminWorkspace main={main} />
}

export function AdminError() {
  return <ErrorState title="Admin page unavailable"><ButtonLink to={paths.admin}>Return to Admin Central</ButtonLink></ErrorState>
}

export function AdminNotFound({ readOnly = false }: { readOnly?: boolean }) {
  return <ErrorState title="Page not found"><ButtonLink to={readOnly ? paths.adminDemo : paths.admin}>Return to Admin Central</ButtonLink></ErrorState>
}
