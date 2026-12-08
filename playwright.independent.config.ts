import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  testMatch: '**/separation.spec.ts',
  outputDir: './test-results-independent',
  use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:5190', trace: 'retain-on-failure' },
  expect: { timeout: 45_000 },
  timeout: 300_000,
  webServer: [
    { command: 'node node_modules/vite/bin/vite.js --config vite.storefront.config.ts --mode storefront', url: 'http://127.0.0.1:5190', timeout: 90_000, env: { STUDIO_MEDIA_DIR: 'test-results-independent/media' } },
    { command: 'node node_modules/vite/bin/vite.js --config vite.admin.config.ts --mode admin', url: 'http://127.0.0.1:5191', timeout: 90_000, env: { STUDIO_MEDIA_DIR: 'test-results-independent/media' } },
  ],
})
