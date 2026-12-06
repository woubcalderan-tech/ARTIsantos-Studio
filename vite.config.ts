import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { pagesBase, pagesPreview } from './build/pages.ts'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? pagesBase : '/',
  plugins: [react(), mode === 'pages' && pagesPreview()],
  test: { environment: 'jsdom', include: ['tests/unit/**/*.test.{ts,tsx}'] },
}))
