import { isAuthApiError, isAuthRetryableFetchError, isAuthSessionMissingError } from '@supabase/supabase-js'
import { hasStaffPermission, staffPermissions, type StaffAccess, type StaffAuthorizationService, type StaffPermission } from '../../domain/contracts/services'
import { createStudioClient } from '../../lib/supabase'

export const staffSessionKey = 'artisantos:staging-staff:session'

export function createStaffAuth() {
  const client = createStudioClient({
    auth: {
      storage: window.sessionStorage,
      storageKey: staffSessionKey,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) => {
        const deadline = AbortSignal.timeout(12_000)
        return fetch(input, {
          ...init,
          signal: init?.signal ? AbortSignal.any([init.signal, deadline]) : deadline,
        })
      },
    },
  })

  const authorization: StaffAuthorizationService = {
    async current(signal) {
      try {
        const { data: { session }, error } = await client.auth.getSession()
        if (signal.aborted) return { status: 'unavailable' }
        if (error) {
          return { status: isAuthSessionMissingError(error) || error.status === 401 ? 'signed-out' : 'unavailable' }
        }
        if (!session) return { status: 'signed-out' }
        const response = await client.rpc('current_studio_staff_access')
          .setHeader('Authorization', 'Bearer ' + session.access_token)
          .abortSignal(signal)
          .maybeSingle<{ staff_role: unknown; permissions: unknown }>()
        if (response.error) return { status: response.status === 401 ? 'denied' : 'unavailable' }
        if (!response.data) return { status: 'denied' }
        const { staff_role: role, permissions } = response.data
        if ((role !== 'owner' && role !== 'developer_admin') || !Array.isArray(permissions)
          || !permissions.every((permission): permission is StaffPermission => staffPermissions.some((item) => item === permission))) {
          return { status: 'unavailable' }
        }
        const access: StaffAccess = { role, permissions }
        return hasStaffPermission(access, 'admin.access') ? { status: 'authorized', access } : { status: 'denied' }
      } catch {
        return { status: 'unavailable' }
      }
    },
  }

  return {
    authorization,
    subscribe(onChange: (signedOut: boolean) => void) {
      const { data } = client.auth.onAuthStateChange((event) => onChange(event === 'SIGNED_OUT'))
      return () => data.subscription.unsubscribe()
    },
    async signIn(email: string, password: string) {
      try {
        const { error } = await client.auth.signInWithPassword({ email, password })
        if (!error) return null
        if (isAuthRetryableFetchError(error) || !isAuthApiError(error) || (error.status ?? 0) >= 500) {
          return 'Sign-in is temporarily unavailable. Try again.'
        }
        return 'Sign-in failed. Check your credentials and try again.'
      } catch {
        return 'Sign-in is temporarily unavailable. Try again.'
      }
    },
    async signOut() {
      let revoked: boolean
      try {
        const { error } = await client.auth.signOut({ scope: 'local' })
        revoked = !error
      } catch {
        revoked = false
      }
      try {
        window.sessionStorage.removeItem(staffSessionKey)
      } catch {
        return false
      }
      return revoked
    },
  }
}

export type StaffAuth = ReturnType<typeof createStaffAuth>
