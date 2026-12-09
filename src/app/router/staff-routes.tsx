import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Layers3 } from 'lucide-react'
import { Navigate, useLocation, type RouteObject } from 'react-router-dom'
import { Button, ButtonLink, EmptyState, PageTitle } from '../../components/ui/primitives'
import { createStaffAuth, type StaffAuth } from '../../data/adapters/staff-auth'
import type { StaffAuthorization } from '../../domain/contracts/services'
import { StaffSignIn } from '../../features/admin/StaffSignIn'
import { storefrontOrigin } from '../application-urls'
import { AdminError, StaffWorkspace } from '../layouts/AdminLayout'
import { adminPath, adminPaths } from './admin-paths'

type Check = StaffAuthorization | { status: 'checking' }

function StaffAccessGate({ auth }: { auth: StaffAuth }) {
  const location = useLocation()
  const [result, setResult] = useState<{ key: string; check: Check }>({ key: location.key, check: { status: 'checking' } })
  const [attempt, setAttempt] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)
  const signingOut = useRef(false)
  const cancelCheck = useRef<() => void>(() => {})
  const check = result.key === location.key ? result.check : { status: 'checking' }

  useEffect(() => {
    let pending: number | undefined
    let current: AbortController | undefined
    function cancel() {
      window.clearTimeout(pending)
      current?.abort()
    }
    function schedule(signedOut = false) {
      cancel()
      if (signingOut.current) return
      setResult((previous) => {
        if (!signedOut && previous.key === location.key && previous.check.status === 'signed-out') return previous
        return { key: location.key, check: { status: signedOut ? 'signed-out' : 'checking' } }
      })
      if (signedOut) return
      const request = new AbortController()
      current = request
      // Leave the synchronous SDK auth callback before calling getSession.
      pending = window.setTimeout(() => {
        void auth.authorization.current(request.signal).then((next) => {
          if (!request.signal.aborted) setResult({ key: location.key, check: next })
        })
      })
    }
    const recheck = () => schedule()
    cancelCheck.current = cancel
    const unsubscribe = auth.subscribe(schedule)
    window.addEventListener('focus', recheck)
    window.addEventListener('online', recheck)
    window.addEventListener('offline', recheck)
    const interval = window.setInterval(recheck, 30_000)
    recheck()
    return () => {
      cancel()
      unsubscribe()
      window.removeEventListener('focus', recheck)
      window.removeEventListener('online', recheck)
      window.removeEventListener('offline', recheck)
      window.clearInterval(interval)
    }
  }, [auth, attempt, location.key])

  async function signOut() {
    signingOut.current = true
    cancelCheck.current()
    setResult({ key: location.key, check: { status: 'checking' } })
    const revoked = await auth.signOut()
    signingOut.current = false
    setNotice(revoked ? null : 'Signed out here. Server sign-out could not be confirmed.')
    setResult({ key: location.key, check: { status: 'signed-out' } })
  }

  if (check.status === 'authorized') {
    if (location.pathname === adminPaths.login) return <Navigate to={adminPath(adminPaths.admin)} replace />
    return <StaffWorkspace endSession={() => void signOut()} />
  }

  return <StaffAccessCard>
    {check.status === 'checking' && <p role="status">{signingOut.current ? 'Signing out…' : 'Checking staff access…'}</p>}
    {check.status === 'signed-out' && <>
      {notice && <p role="status">{notice}</p>}
      <StaffSignIn signIn={auth.signIn} />
    </>}
    {check.status === 'denied' && <p role="alert">This account does not have active staff access.</p>}
    {check.status === 'unavailable' && <>
      <p role="alert">Staff access could not be verified. Try again.</p>
      <Button onClick={() => setAttempt((previous) => previous + 1)}>Retry access check</Button>
    </>}
    {(check.status === 'denied' || check.status === 'unavailable') && <Button onClick={() => void signOut()}>Sign out</Button>}
  </StaffAccessCard>
}

function StaffAccessCard({ children }: { children: ReactNode }) {
  return <main className="admin-access">
    <PageTitle title="Admin Central staff sign-in" />
    <section className="card"><Layers3 size={28} aria-hidden="true" /><h1>Admin Central</h1>
      {children}
      <a href={storefrontOrigin()}>Return to storefront</a>
    </section>
  </main>
}

export function staffRoutes(): RouteObject[] {
  let auth: StaffAuth
  try {
    auth = createStaffAuth()
  } catch {
    return [{ path: adminPaths.fallback, element: <StaffAccessCard><p role="alert">Staff sign-in is unavailable.</p></StaffAccessCard> }]
  }
  return [{
    path: adminPath(adminPaths.admin),
    element: <StaffAccessGate auth={auth} />,
    errorElement: <AdminError />,
    children: [
      { index: true, element: <EmptyState title="Dashboard data unavailable"><p>Staging staff access is active. Studio data services are unavailable.</p></EmptyState> },
      { path: adminPaths.login, element: null },
      { path: adminPaths.fallback, element: <EmptyState title="Workspace unavailable">
        <ButtonLink to={adminPath(adminPaths.admin)}>Return to Dashboard</ButtonLink>
      </EmptyState> },
    ],
  }]
}
