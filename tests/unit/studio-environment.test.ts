import { afterEach, describe, expect, it, vi } from 'vitest'
import { resolveStudioEnvironment } from '../../build/studio-environment'

const staging = 'https://vjgtuxvvoliazdqaqszc.supabase.co'
const publishableKey = 'sb_publishable_test_fixture'

function setup(target: string, url = staging, key = publishableKey) {
  vi.stubEnv('VITE_STUDIO_ENV', target)
  vi.stubEnv('VITE_SUPABASE_URL', url)
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', key)
}

afterEach(() => vi.unstubAllEnvs())

describe('Supabase environment selection', () => {
  it('keeps implicit production and the explicit Pages demo independent of the local pair', () => {
    setup('')
    expect(resolveStudioEnvironment({ command: 'build', mode: 'storefront' }))
      .toEqual({ target: 'production', supabase: null })
    expect(resolveStudioEnvironment({ command: 'build', mode: 'pages' }))
      .toEqual({ target: 'pages-demo', supabase: null })
  })

  it('supports fixture-only loopback development but refuses fixture builds', () => {
    setup('local', '', '')
    expect(resolveStudioEnvironment({ command: 'serve', mode: 'admin' }))
      .toEqual({ target: 'local', supabase: null })
    expect(() => resolveStudioEnvironment({ command: 'build', mode: 'admin' })).toThrow(/Fixture environments/)
    setup('pages-demo')
    expect(() => resolveStudioEnvironment({ command: 'build', mode: 'admin' })).toThrow(/Fixture environments/)
  })

  it('requires staging to use its designated project and production to use a distinct one', () => {
    setup('staging')
    expect(resolveStudioEnvironment({ command: 'build', mode: 'admin' }))
      .toEqual({ target: 'staging', supabase: { url: staging, key: publishableKey } })
    setup('staging', 'https://different.supabase.co')
    expect(() => resolveStudioEnvironment({ command: 'build', mode: 'admin' })).toThrow(/does not match/)
    setup('production')
    expect(() => resolveStudioEnvironment({ command: 'build', mode: 'storefront' })).toThrow(/does not match/)
    setup('production', 'https://different.supabase.co')
    expect(resolveStudioEnvironment({ command: 'build', mode: 'storefront' }).supabase?.url)
      .toBe('https://different.supabase.co')
  })

  it('rejects incomplete pairs and secret-format keys', () => {
    setup('staging', staging, '')
    expect(() => resolveStudioEnvironment({ command: 'build', mode: 'storefront' })).toThrow(/publishable API key/)
    setup('staging', staging, 'sb_' + 'secret_fixture')
    expect(() => resolveStudioEnvironment({ command: 'build', mode: 'storefront' })).toThrow(/publishable API key/)
  })
})
