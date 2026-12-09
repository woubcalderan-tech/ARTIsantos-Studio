import type { Plugin } from 'vite'

export function hostingFiles(application: 'storefront' | 'admin'): Plugin {
  return {
    name: 'studio-hosting-files',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const forbidden = application === 'storefront'
          ? /\/src\/(?:admin-main\.|features\/(?:admin|website-studio|media-library)\/|components\/admin\/|app\/(?:layouts\/AdminLayout|router\/(?:admin|staff)-routes|providers\/demo-session)|data\/(?:fixtures\/admin\.|adapters\/(?:admin-fixtures|staff-auth)))/
          : /\/src\/(?:components\/storefront\/|features\/(?:catalog|homepage|media-library)\/|features\/website-studio\/(?!navigation\.ts)|app\/(?:layouts\/StorefrontLayout|router\/storefront-routes)|data\/fixtures\/admin\.)/
        for (const chunk of Object.values(bundle)) {
          if (chunk.type !== 'chunk') continue
          for (const [id, module] of Object.entries(chunk.modules)) {
            if (module.renderedLength && forbidden.test(id.replaceAll('\\', '/'))) {
              throw new Error(application + ' contains an unintended application module: ' + id)
            }
          }
        }
        if (application === 'admin') {
          const html = bundle['admin.entry.html']
          if (html?.type !== 'asset') throw new Error('Admin HTML was not generated.')
          delete bundle['admin.entry.html']
          this.emitFile({ type: 'asset', fileName: 'index.html', source: html.source })
          this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nAllow: /\n' })
        }
        this.emitFile({
          type: 'asset', fileName: '.htaccess', source: [
            'DirectoryIndex index.html',
            'RewriteEngine On',
            'RewriteRule ^__studio-media(?:/|$) - [R=404,L]',
            'RewriteCond %{REQUEST_FILENAME} !-f',
            'RewriteCond %{REQUEST_FILENAME} !-d',
            'RewriteCond %{REQUEST_METHOD} ^(?:GET|HEAD)$',
            'RewriteRule ^(?!assets(?:/|$)|images(?:/|$)|brand(?:/|$))[^.]*$ index.html [L]',
            '<IfModule mod_headers.c>',
            ...(application === 'admin' ? ['  Header always set X-Robots-Tag "noindex, nofollow"'] : []),
            '  <FilesMatch "\\.html$">',
            '    Header set Cache-Control "no-cache"',
            '  </FilesMatch>',
            '  <FilesMatch "-[A-Za-z0-9_-]{8}\\.(css|js|woff2)$">',
            '    Header set Cache-Control "public, max-age=31536000, immutable"',
            '  </FilesMatch>',
            '</IfModule>',
            '',
          ].join('\n'),
        })
      },
    },
  }
}

export function adminDevelopmentEntry(): Plugin {
  return {
    name: 'studio-admin-entry',
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        const url = new URL(request.url ?? '/', 'http://localhost')
        if ((request.method === 'GET' || request.method === 'HEAD')
          && request.headers.accept?.includes('text/html')
          && !url.pathname.includes('.') && !url.pathname.startsWith('/__studio-media/')) {
          request.url = '/admin.entry.html' + url.search
        }
        next()
      })
    },
  }
}
