import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link, Navigate, Outlet, useLoaderData, useLocation, useMatch, useRevalidator } from 'react-router-dom'
import { Layers3 } from 'lucide-react'
import { AdminSidebar, AdminTopbar } from '../../components/admin/navigation'
import { Button, ButtonLink, ErrorState, PageTitle } from '../../components/ui/primitives'
import { demoSession } from '../providers/demo-session'
import { adminPath, adminPaths } from '../router/admin-paths'
import { storefrontOrigin } from '../application-urls'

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

function AdminWorkspace({ main, endSession, staff = false }: {
  main: RefObject<HTMLElement | null>; endSession?: () => void; staff?: boolean
}) {
  const readOnly = !endSession
  const editorMatch = useMatch(adminPath(adminPaths.studioHomepage))
  const mediaMatch = useMatch(adminPath(adminPaths.studioMedia))
  const editor = import.meta.env.DEV && !readOnly && !staff && Boolean(editorMatch || mediaMatch)
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 1150)
  return <div className={'admin-layout' + (editor ? ' studio-workspace' : '')} data-sidebar={editor ? sidebarOpen : undefined}>
    <a className="skip-link" href="#admin-main">Skip to workspace</a>
    <AdminSidebar endSession={endSession} hidden={editor && !sidebarOpen} staff={staff} />
    <div className="admin-content">
      {readOnly && <aside className="preview-banner"><strong>Development preview</strong><span>Read-only Admin Central demo with fictional data</span></aside>}
      {!editor && (staff ? <header className="admin-topbar"><strong>Staging workspace</strong></header> : <AdminTopbar readOnly={readOnly} />)}
      <main id="admin-main" tabIndex={-1} ref={main} className={editor ? 'studio-main' : 'admin-workspace'}>
        <Outlet context={editor ? { sidebarOpen, toggleSidebar: () => setSidebarOpen((open) => !open) } : undefined} />
      </main>
    </div>
  </div>
}

export function StaffWorkspace({ endSession }: { endSession: () => void }) {
  const main = useWorkspaceFocus(true)
  return <AdminWorkspace main={main} endSession={endSession} staff />
}

export function AdminLayout({ login = false }: { login?: boolean }) {
  const { active, available } = useLoaderData<{ active: boolean; available: boolean }>()
  const { revalidate } = useRevalidator()
  const main = useWorkspaceFocus(active)
  if (login && active) return <Navigate to={adminPath(adminPaths.admin)} replace />
  if (!active) {
    return <main className="admin-access" tabIndex={-1} ref={main}>
      <PageTitle title="Admin Central" />
      <section className="card"><Layers3 size={28} aria-hidden="true" /><h1>Admin Central</h1>
        {import.meta.env.DEV && available ? <>
          <p>Open a development-only mock admin session to review this workspace with fictional sample data.</p>
          <Button onClick={() => { demoSession.start(); void revalidate() }}>Start development demo</Button>
        </> : <p>Administrative access is unavailable.</p>}
        {import.meta.env.MODE === 'admin' && !login && !available && <Link to={adminPaths.login}>Administrator sign-in</Link>}
        {import.meta.env.MODE === 'admin'
          ? <a href={storefrontOrigin()}>Return to storefront</a>
          : <Link to={"/"}>Return to storefront</Link>}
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
  return <ErrorState title="Admin page unavailable"><ButtonLink to={adminPath(adminPaths.admin)}>Return to Admin Central</ButtonLink></ErrorState>
}

export function AdminNotFound({ readOnly = false }: { readOnly?: boolean }) {
  return <ErrorState title="Page not found"><ButtonLink to={readOnly ? adminPaths.adminDemo : adminPath(adminPaths.admin)}>Return to Admin Central</ButtonLink></ErrorState>
}
