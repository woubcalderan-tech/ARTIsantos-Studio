import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { adminDevelopmentEntry, hostingFiles } from './build/hosting.ts'
import { studioMedia } from './build/media-library.ts'

export default defineConfig(({ command }) => ({
  base: '/',
  cacheDir: 'node_modules/.vite-admin',
  optimizeDeps: { entries: ['admin.entry.html'] },
  publicDir: command === 'build' ? false : 'public',
  plugins: [react(), adminDevelopmentEntry(), command === 'serve' && studioMedia(), hostingFiles('admin')],
  build: { outDir: 'dist/admin', rolldownOptions: { input: 'admin.entry.html' } },
  server: {
    host: '127.0.0.1', port: 5191, strictPort: true,
    watch: { ignored: ['**/dist/**', '**/verification/**', '**/test-results*/**'] },
  },
}))
