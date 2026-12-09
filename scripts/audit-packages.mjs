import assert from 'node:assert/strict'
import { readdir, readFile, stat } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { gzipSync } from 'node:zlib'

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  return (await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? filesUnder(path) : [path]
  }))).flat()
}

for (const application of ['storefront', 'admin']) {
  const output = join('dist', application)
  const html = await readFile(join(output, 'index.html'), 'utf8')
  const config = await readFile(join(output, '.htaccess'), 'utf8')
  assert.match(html, /src="\/assets\//)
  assert.doesNotMatch(html, /\/src\/|@vite\/client|ARTIsantos-Studio\//)
  assert.match(config, /DirectoryIndex index\.html/)
  assert.match(config, /index\.html \[L\]/)
  assert.match(config, /immutable/)
  const files = await filesUnder(output)
  let size = 0
  let javascript = 0
  let zippedJavaScript = 0
  for (const file of files) {
    size += (await stat(file)).size
    assert.doesNotMatch(file, /(?:^|[/\\])(?:node_modules|\.studio-media|\.env[^/\\]*|package\.json|admin(?:\.entry)?\.html)(?:$|[/\\])|\.map$/)
    if (!['.js', '.css', '.html', '.txt', '.webmanifest'].includes(extname(file))) continue
    const bytes = await readFile(file)
    const text = bytes.toString()
    assert.doesNotMatch(text, /127\.0\.0\.1|localhost:\d+|@vite\/client|\/node_modules\/|studio_media_session|artisantos:dev-admin|Start development demo|sb_secret_[A-Za-z0-9_-]{12,}|SUPABASE_SERVICE_ROLE_KEY|-----BEGIN [A-Z ]*PRIVATE KEY-----/)
    assert.doesNotMatch(text, /current_studio_staff_access|artisantos:staging-staff|Staff email/)
    if (extname(file) === '.js') {
      javascript += bytes.length
      zippedJavaScript += gzipSync(bytes).length
    }
    if (application === 'storefront') assert.doesNotMatch(text, /The extraordinary awaits\.|Shop All Artwork|Administrative access is unavailable|Avery Stone|Admin Central demo|Homepage editor|\/admin(?:-demo|\/[a-z-]+)/)
    if (application === 'admin') assert.doesNotMatch(text, /The extraordinary awaits\.|Shop All Artwork|[a-z]+\/__studio-media\/upload|Avery Stone/)
  }
  if (application === 'admin') {
    assert.match(html, /noindex, nofollow/)
    assert.match(config, /X-Robots-Tag/)
    assert.match(await readFile(join(output, 'robots.txt'), 'utf8'), /Allow: \//)
    assert.ok(!files.some((file) => /[/\\](brand|images)[/\\]/.test(file)))
  }
  console.log(application + ' package: ' + files.length + ' files, ' + size + ' bytes total, ' + javascript + ' JS bytes, ' + zippedJavaScript + ' gzip JS bytes')
}
