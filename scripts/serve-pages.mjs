import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const [base, output, port = '4280', mode] = process.argv.slice(2)
const spa = mode === 'spa'
if (!base?.startsWith('/') || !base.endsWith('/') || !output) {
  throw new Error('Pass a Pages base path and build directory.')
}
const root = resolve(output)
const types = {
  '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript',
  '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webmanifest': 'application/manifest+json', '.txt': 'text/plain',
}

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1')
  if (!url.pathname.startsWith(base)) return response.writeHead(404).end()

  const relative = url.pathname.slice(base.length)
  if (relative.split('/').some((component) => component.startsWith('.'))) return response.writeHead(404).end()
  const extension = extname(relative)
  const fallbackRoute = spa && !relative.includes('.') && !/^(assets|images|brand|__studio-media)(\/|$)/.test(relative)
    && (request.method === 'GET' || request.method === 'HEAD')
  const file = resolve(root, extension ? relative : relative + (relative.endsWith('/') || !relative ? '' : '/') + 'index.html')
  if (!file.startsWith(root + sep)) return response.writeHead(404).end()

  try {
    const content = await readFile(file)
    if (!spa && !extension && !url.pathname.endsWith('/')) {
      return response.writeHead(301, { Location: url.pathname + '/' + url.search }).end()
    }
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(content)
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') return response.writeHead(500).end()
    const fallback = await readFile(resolve(root, fallbackRoute ? 'index.html' : '404.html')).catch(() => null)
    response.writeHead(fallbackRoute && fallback ? 200 : 404, { 'Content-Type': types['.html'] }).end(fallback)
  }
}).listen(Number(port), '127.0.0.1')
