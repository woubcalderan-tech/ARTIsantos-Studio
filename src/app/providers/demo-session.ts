import { canUseLocalFixtures } from '../../lib/supabase-environment'

const key = 'artisantos:dev-admin'

export const demoSession = {
  available: () => import.meta.env.DEV && canUseLocalFixtures(),
  active: () => import.meta.env.DEV && canUseLocalFixtures() && window.sessionStorage.getItem(key) === 'active',
  start() { if (import.meta.env.DEV && canUseLocalFixtures()) window.sessionStorage.setItem(key, 'active') },
  end() { if (import.meta.env.DEV && canUseLocalFixtures()) window.sessionStorage.removeItem(key) },
}
