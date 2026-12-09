import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { studioMedia } from './build/media-library.ts'
import { pagesBase, pagesPreview } from './build/pages.ts'
import { defineStudioEnvironment, resolveStudioEnvironment } from './build/studio-environment.ts'

export default defineConfig((env) => {
  const environment = resolveStudioEnvironment(env)
  return {
    define: defineStudioEnvironment(environment),
    base: env.mode === 'pages' ? pagesBase : '/',
    plugins: [
      react(),
      { name: 'studio-combined-preview', transformIndexHtml: { order: 'pre', handler: (html) => html.replace('/src/main.tsx', '/src/preview-main.tsx') } },
      env.mode === 'development' && environment.target === 'local' && studioMedia(),
      env.mode === 'pages' && pagesPreview(),
    ],
    build: { outDir: env.mode === 'pages' ? 'dist/pages' : 'dist/preview' },
    test: { environment: 'jsdom', include: ['tests/unit/**/*.test.{ts,tsx}'] },
  }
})
