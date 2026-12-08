import assert from 'node:assert/strict'
import console from 'node:console'
import { createHash, randomUUID } from 'node:crypto'
import { access, mkdtemp, realpath, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import process from 'node:process'
import sharp from 'sharp'
import { createServer } from 'vite'

const origin = 'http://127.0.0.1:5192'
const endpoint = origin + '/__studio-media'
const temporaryRoot = await realpath(tmpdir())
const store = await mkdtemp(join(temporaryRoot, 'studio-media-test-'))
const previousFolder = process.env.STUDIO_MEDIA_DIR
process.env.STUDIO_MEDIA_DIR = store
const headers = { Origin: origin, 'Sec-Fetch-Site': 'same-origin' }
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const request = (path, init) => fetch(endpoint + path, init)
let server
let cookie

async function boot() {
  server = await createServer({
    mode: 'development', server: { host: '127.0.0.1', port: 5192, strictPort: true }, logLevel: 'warn',
  })
  await server.listen()
  const response = await request('/session', { method: 'POST', headers })
  assert.equal(response.status, 200)
  cookie = response.headers.get('set-cookie').split(';')[0]
}

async function action(path, data) {
  const response = await request(path, {
    method: 'POST', headers: { ...headers, Cookie: cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  })
  assert.equal(response.status, 200, await response.clone().text())
  return response.json()
}

try {
  await boot()
  const tooLarge = await request('/upload?filename=too-large.png&folder=homepage', {
    method: 'POST', headers: { ...headers, Cookie: cookie }, body: Buffer.alloc(24 * 1024 * 1024 + 1),
  })
  assert.equal(tooLarge.status, 413)
  const original = await sharp({ create: { width: 3024, height: 1820, channels: 4, background: { r: 170, g: 123, b: 64, alpha: .6 } } }).png().toBuffer()
  const upload = await request('/upload?filename=restart-preview.png&folder=homepage', {
    method: 'POST', headers: { ...headers, Cookie: cookie }, body: original,
  })
  assert.equal(upload.status, 200, await upload.clone().text())
  const { asset } = await upload.json()
  await action('/action', { type: 'favorite', ids: [asset.id], favorite: true })
  await action('/action', { type: 'folder', name: 'Restart parent', parentId: null })
  const loadLibrary = async () => (await request('/library', { headers: { Cookie: cookie } })).json()
  const parent = (await loadLibrary()).folders.find(({ name }) => name === 'Restart parent')
  await action('/action', { type: 'folder', name: 'Restart child', parentId: parent.id })
  const child = (await loadLibrary()).folders.find(({ name }) => name === 'Restart child')
  const cycle = await request('/action', { method: 'POST', headers: { ...headers, Cookie: cookie },
    body: JSON.stringify({ type: 'folder', id: parent.id, name: parent.name, parentId: child.id }) })
  assert.equal(cycle.status, 400)
  await action('/action', { type: 'move', ids: [asset.id], folderId: child.id })
  const leaseId = randomUUID()
  await action('/lease/' + leaseId, { usage: [{ assetId: asset.id, key: 'restart-check', label: 'Homepage / Hero / Desktop', state: 'draft' }] })
  await server.close()
  server = undefined
  await boot()
  const listing = await (await request('/library', { headers: { Cookie: cookie } })).json()
  const storedAsset = listing.assets.find((entry) => entry.id === asset.id)
  assert.equal(storedAsset.favorite, true)
  assert.equal(storedAsset.folderId, child.id)
  assert.equal(listing.folders.find(({ id }) => id === child.id).parentId, parent.id)
  assert.equal(listing.usage.some((entry) => entry.assetId === asset.id && entry.state === 'draft'), true)
  const preserved = await request('/original/' + asset.id, { headers: { Cookie: cookie } })
  assert.equal(hash(Buffer.from(await preserved.arrayBuffer())), hash(original))
  const derivative = await request('/web/' + asset.id)
  assert.equal(derivative.status, 200)
  const optimized = await sharp(Buffer.from(await derivative.arrayBuffer())).metadata()
  assert.equal(optimized.hasAlpha, true)
  assert.equal(optimized.width, 2560)
  assert.deepEqual(await action('/action', { type: 'delete', ids: [asset.id] }), { deleted: 0, protected: 1 })
  await action('/lease/' + leaseId, { usage: [] })
  const legacy = listing.assets.find(({ legacyPath }) => legacyPath === 'images/hero.webp')
  assert.deepEqual(await action('/action', { type: 'delete', ids: [asset.id, legacy.id] }), { deleted: 1, protected: 1 })
  await assert.rejects(access(join(store, asset.id)), { code: 'ENOENT' })
  assert.equal((await request('/web/' + asset.id)).status, 404)
  console.log('Local media restart verified: original bytes, optimized image, nested folders, favorites, active usage protection and deletion.')
} finally {
  await server?.close()
  if (previousFolder === undefined) delete process.env.STUDIO_MEDIA_DIR
  else process.env.STUDIO_MEDIA_DIR = previousFolder
  const checkedStore = await realpath(store)
  assert.equal(dirname(checkedStore), temporaryRoot)
  await rm(checkedStore, { recursive: true, force: true, maxRetries: 8, retryDelay: 100 })
}
