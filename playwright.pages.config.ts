import { defineConfig, devices } from '@playwright/test'
import { pagesBase } from './build/pages.ts'

const remote = process.env.PAGES_URL
const local = 'http://127.0.0.1:4280' + pagesBase

export default defineConfig({
  testDir: './tests/browser',
  outputDir: './test-results-pages',
  testMatch: '**/pages.spec.ts',
  use: { ...devices['Desktop Chrome'], baseURL: remote ?? local, trace: 'retain-on-failure' },
  webServer: remote ? undefined : {
    command: 'node scripts/serve-pages.mjs ' + pagesBase + ' dist/pages',
    url: local,
    timeout: 90_000,
  },
})
