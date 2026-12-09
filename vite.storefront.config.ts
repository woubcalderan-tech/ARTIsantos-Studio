import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { hostingFiles } from './build/hosting.ts'
import { privateMediaFiles, storageRoot } from './build/local-media-privacy.ts'
import { defineStudioEnvironment, resolveStudioEnvironment } from './build/studio-environment.ts'

export default defineConfig((env) => ({
  define: defineStudioEnvironment(resolveStudioEnvironment(env)),
  base: '/',
  cacheDir: 'node_modules/.vite-storefront',
  optimizeDeps: { entries: ['index.html'] },
  plugins: [react(), hostingFiles('storefront')],
  build: { outDir: 'dist/storefront' },
  server: {
    host: '127.0.0.1', port: 5190, strictPort: true,
    fs: { deny: [
      ...privateMediaFiles(storageRoot(process.cwd())),
      '**/admin.entry.html', '**/src/admin-main.tsx', '**/dist/admin/**',
    ] },
    watch: { ignored: ['**/dist/**', '**/verification/**', '**/test-results*/**'] },
    proxy: {
      '^/__studio-media/web/': {
        target: 'http://127.0.0.1:5191', changeOrigin: true,
        configure(proxy) {
          proxy.on('proxyReq', (request) => {
            request.removeHeader('cookie')
            request.removeHeader('authorization')
          })
        },
        bypass(request) {
          if (request.method === 'GET' || request.method === 'HEAD') return
          return false
        },
      },
    },
  },
}))
