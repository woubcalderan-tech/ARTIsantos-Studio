import type { Plugin } from 'vite'
import { artworkPath, collectionPath, paths } from '../src/app/router/paths.ts'
import { adminPaths, demoAdminPath } from '../src/app/router/admin-paths.ts'
import { artworks, collections } from '../src/data/fixtures/catalog.ts'

export const pagesBase = '/ARTIsantos-Studio/'

export function pagesPreview(): Plugin {
  return {
    name: 'studio-pages-preview',
    transformIndexHtml() {
      return [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' }]
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const index = bundle['index.html']
        if (index?.type !== 'asset') throw new Error('Pages preview requires a built index.html.')
        const staticPaths = [...Object.values(paths), ...Object.values(adminPaths)].filter((path) =>
          path !== paths.home && !path.includes(':') && !path.includes('*')
          && path !== adminPaths.websiteStudio && !path.startsWith(adminPaths.websiteStudio + '/'),
        )
        const routes = new Set([
          ...staticPaths,
          ...artworks.filter(({ publication }) => publication !== 'draft').map(({ slug }) => artworkPath(slug)),
          ...collections.map(({ slug }) => collectionPath(slug)),
          ...staticPaths.filter((path) => path.startsWith(adminPaths.admin + '/')).map(demoAdminPath),
        ])
        for (const route of routes) {
          this.emitFile({ type: 'asset', fileName: route.slice(1) + '/index.html', source: index.source })
        }
        this.emitFile({ type: 'asset', fileName: '404.html', source: index.source })
      },
    },
  }
}
