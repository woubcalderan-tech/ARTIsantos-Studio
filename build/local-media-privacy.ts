import { resolve } from 'node:path'
import { normalizePath } from 'vite'

export function storageRoot(projectRoot: string) {
  return resolve(projectRoot, process.env.STUDIO_MEDIA_DIR || '.studio-media')
}

export function privateMediaFiles(root: string) {
  return [
    '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml',
    '**/.git/**', '**/.studio-media/**', '**/test-results*/**', '**/verification/**',
    '**/docs/reference/**', normalizePath(root) + '/**',
  ]
}
