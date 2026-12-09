import { loadEnv, type ConfigEnv } from 'vite'
import type { StudioEnvironment } from '../src/lib/supabase-environment.ts'

const stagingOrigin = 'https://vjgtuxvvoliazdqaqszc.supabase.co'

export function resolveStudioEnvironment({ command, mode, isPreview }: ConfigEnv): StudioEnvironment {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const dev = command === 'serve' && !isPreview
  const target = mode === 'pages' ? 'pages-demo' : env.VITE_STUDIO_ENV || (dev ? 'local' : 'production')
  if (target !== 'local' && target !== 'staging' && target !== 'production' && target !== 'pages-demo') {
    throw new Error('VITE_STUDIO_ENV must be local, staging or production.')
  }
  if ((target === 'pages-demo' && mode !== 'pages') || (target === 'local' && !dev)) {
    throw new Error('Fixture environments require the Pages demo mode or local Vite development.')
  }

  const environment: StudioEnvironment = { target, supabase: null }
  // Implicit production builds must never inherit the staging pair from .env.local.
  if (target === 'pages-demo' || (target === 'production' && !env.VITE_STUDIO_ENV)) {
    return environment
  }

  const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = env
  if (url || key || target !== 'local') {
    const endpoint = URL.parse(url ?? '')
    const hosted = endpoint?.protocol === 'https:' && /^[a-z0-9-]+\.supabase\.co$/.test(endpoint.hostname)
      && !endpoint.port
    const loopback = target === 'local' && endpoint?.protocol === 'http:'
      && ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname)
    if (!endpoint || (!hosted && !loopback) || endpoint.href !== endpoint.origin + '/'
      || !key || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
      throw new Error('Set a Supabase project URL and a publishable API key for the selected environment.')
    }
    if ((target === 'staging' && endpoint.origin !== stagingOrigin)
      || (target === 'production' && endpoint.origin === stagingOrigin)) {
      throw new Error('The Supabase project URL does not match the selected environment.')
    }
    environment.supabase = { url: endpoint.origin, key }
  }
  return environment
}

export function defineStudioEnvironment(environment: StudioEnvironment) {
  return {
    __STUDIO_ENVIRONMENT__: JSON.stringify(environment),
    __STUDIO_HAS_SUPABASE__: JSON.stringify(environment.supabase !== null),
  }
}
