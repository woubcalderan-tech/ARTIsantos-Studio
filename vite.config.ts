import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { studioMedia } from './build/media-library.ts'
import { pagesBase, pagesPreview } from './build/pages.ts'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? pagesBase : '/',
  plugins: [
    react(),
    { name: 'studio-combined-preview', transformIndexHtml: { order: 'pre', handler: (html) => html.replace('/src/main.tsx', '/src/preview-main.tsx') } },
    mode === 'development' && studioMedia(),
    mode === 'pages' && pagesPreview(),
  ],
  build: { outDir: mode === 'pages' ? 'dist/pages' : 'dist/preview' },
  test: { environment: 'jsdom', include: ['tests/unit/**/*.test.{ts,tsx}'] },
}))
