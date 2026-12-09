export interface StudioEnvironment {
  target: 'local' | 'staging' | 'production' | 'pages-demo'
  supabase: { url: string; key: string } | null
}

declare const __STUDIO_ENVIRONMENT__: StudioEnvironment

export const studioEnvironment = __STUDIO_ENVIRONMENT__

export function canUseLocalFixtures() {
  return import.meta.env.DEV && studioEnvironment.target === 'local'
    && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
}
