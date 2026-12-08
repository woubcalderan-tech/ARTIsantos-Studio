import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  testMatch: '**/production.spec.ts',
  outputDir: './test-results-production',
  use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:4180', trace: 'retain-on-failure' },
  expect: { timeout: 15_000 },
  webServer: [
    { command: 'node scripts/serve-pages.mjs / dist/storefront 4180 spa', url: 'http://127.0.0.1:4180', timeout: 90_000 },
    { command: 'node scripts/serve-pages.mjs / dist/admin 4181 spa', url: 'http://127.0.0.1:4181', timeout: 90_000 },
  ],
})
