import { defineConfig, devices } from '@playwright/test'

const origin = 'http://127.0.0.1:4391'

export default defineConfig({
  testDir: './tests/browser',
  testMatch: '**/staff.spec.ts',
  outputDir: './test-results-staff',
  use: { ...devices['Desktop Chrome'], baseURL: origin, trace: 'retain-on-failure' },
  expect: { timeout: 15_000 },
  webServer: {
    command: 'node scripts/serve-pages.mjs / dist/admin-staging 4391 spa',
    url: origin,
    timeout: 90_000,
  },
})
