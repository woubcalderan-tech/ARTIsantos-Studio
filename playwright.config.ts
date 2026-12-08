import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  use: { ...devices['Desktop Chrome'], trace: 'retain-on-failure' },
  workers: 2,
  expect: { timeout: 10_000 },
  projects: [
    { name: 'chromium-development', testMatch: ['**/development.spec.ts', '**/media.spec.ts'], use: { baseURL: 'http://127.0.0.1:5180' } },
  ],
  webServer: [
    { command: 'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5180 --strictPort', url: 'http://127.0.0.1:5180', timeout: 150_000, env: { STUDIO_MEDIA_DIR: 'test-results/media-storage' } },
  ],
})
