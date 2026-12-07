import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const [base, output] = process.argv.slice(2)
if (!base?.startsWith('/') || !base.endsWith('/') || !output) {
  throw new Error('Pass a Pages base path and build directory.')
}
const root = resolve(output)
const types = {
  '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript',
  '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.png': 'image/png', '.webmanifest': 'application/manifest+json',
}

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1')
  if (!url.pathname.startsWith(base)) return response.writeHead(404).end()

  const relative = url.pathname.slice(base.length)
  const extension = extname(relative)
  const file = resolve(root, extension ? relative : relative + (relative.endsWith('/') || !relative ? '' : '/') + 'index.html')
  if (!file.startsWith(root + sep)) return response.writeHead(404).end()

  try {
    const content = await readFile(file)
    if (!extension && !url.pathname.endsWith('/')) {
      return response.writeHead(301, { Location: url.pathname + '/' + url.search }).end()
    }
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(content)
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') return response.writeHead(500).end()
    const fallback = await readFile(resolve(root, '404.html')).catch(() => null)
    response.writeHead(404, { 'Content-Type': types['.html'] }).end(fallback)
  }
}).listen(4280, '127.0.0.1')
