import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { adminDevelopmentEntry, hostingFiles } from './build/hosting.ts'
import { studioMedia } from './build/media-library.ts'
import { defineStudioEnvironment, resolveStudioEnvironment } from './build/studio-environment.ts'

export default defineConfig((env) => {
  const environment = resolveStudioEnvironment(env)
  return {
    define: {
      ...defineStudioEnvironment(environment),
      __STUDIO_STAFF_AUTH__: JSON.stringify(environment.target === 'staging'),
    },
    base: '/',
    cacheDir: 'node_modules/.vite-admin',
    optimizeDeps: { entries: ['admin.entry.html'] },
    publicDir: env.command === 'build' ? false : 'public',
    plugins: [react(), adminDevelopmentEntry(), environment.target === 'local' && studioMedia(), hostingFiles('admin')],
    build: { outDir: 'dist/admin', rolldownOptions: { input: 'admin.entry.html' } },
    server: {
      host: '127.0.0.1', port: 5191, strictPort: true,
      watch: { ignored: ['**/dist/**', '**/verification/**', '**/test-results*/**'] },
    },
  }
})
