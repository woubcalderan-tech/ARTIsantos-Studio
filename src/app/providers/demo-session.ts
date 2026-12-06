const key = 'artisantos:dev-admin'

function localDevelopment() {
  return ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
}

export const demoSession = {
  available: () => import.meta.env.DEV && localDevelopment(),
  active: () => import.meta.env.DEV && localDevelopment() && window.sessionStorage.getItem(key) === 'active',
  start() { if (import.meta.env.DEV && localDevelopment()) window.sessionStorage.setItem(key, 'active') },
  end() { if (import.meta.env.DEV && localDevelopment()) window.sessionStorage.removeItem(key) },
}
