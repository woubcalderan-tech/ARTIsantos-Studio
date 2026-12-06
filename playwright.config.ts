import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  use: { ...devices['Desktop Chrome'], trace: 'retain-on-failure' },
  workers: 2,
  projects: [
    { name: 'chromium-development', testMatch: '**/development.spec.ts', use: { baseURL: 'http://127.0.0.1:5180' } },
    { name: 'chromium-production', testMatch: '**/production.spec.ts', use: { baseURL: 'http://127.0.0.1:4180' } },
  ],
  webServer: [
    { command: 'npm run dev -- --host 127.0.0.1 --port 5180 --strictPort', url: 'http://127.0.0.1:5180', timeout: 30_000 },
    { command: 'npm run preview -- --host 127.0.0.1 --port 4180 --strictPort', url: 'http://127.0.0.1:4180', timeout: 30_000 },
  ],
})
