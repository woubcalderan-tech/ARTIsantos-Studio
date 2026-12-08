import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { basename, isAbsolute, join, relative, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import sharp from 'sharp'
import { normalizePath, type Plugin } from 'vite'
import { legacyMedia, mediaFolders } from '../src/data/fixtures/media-library.ts'
import { mediaApi, type ImageMime, type MediaAsset, type MediaFolder, type MediaSnapshot, type MediaUsage, type MediaVariant } from '../src/domain/contracts/media.ts'
import { publishedMediaUsage } from '../src/lib/media-usage.ts'
import { privateMediaFiles, storageRoot } from './local-media-privacy.ts'

type StoredAsset = MediaAsset & { digest: string }
interface Index { assets: StoredAsset[]; folders: MediaFolder[] }
type Lease = { owner: string; expires: number; usage: MediaUsage[] }

class MediaError extends Error {
  readonly code: number
  constructor(message: string, code = 400) { super(message); this.code = code }
}

const mimeByFormat = new Map<string, ImageMime>([['jpeg', 'image/jpeg'], ['png', 'image/png'], ['webp', 'image/webp']])
const loopbacks = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])
const hosts = new Set(['localhost', '127.0.0.1', '[::1]'])
const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/
const cookieName = 'studio_media_session'
const leaseMs = 5 * 60_000

function boundedNumber(input: string | undefined, fallback: number, maximum: number) {
  const value = Number(input)
  return Number.isSafeInteger(value) && value > 0 ? Math.min(maximum, value) : fallback
}

function digest(source: Buffer) { return createHash('sha256').update(source).digest('hex') }

function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new MediaError('Invalid request.')
  return input as Record<string, unknown>
}

function hasControls(value: string) { return [...value].some((character) => character.charCodeAt(0) < 32) }

function text(input: unknown, maximum: number, required = true) {
  if (typeof input !== 'string' || input.length > maximum || required && !input.trim() || hasControls(input)) {
    throw new MediaError('Check the name and field lengths.')
  }
  return input.trim()
}

async function body(req: IncomingMessage, limit: number) {
  if (Number(req.headers['content-length']) > limit) {
    req.resume()
    throw new MediaError('This file exceeds the upload size limit.', 413)
  }
  const parts: Buffer[] = []
  let bytes = 0
  return new Promise<Buffer>((accept, reject) => {
    req.on('data', (part: Buffer) => {
      bytes += part.length
      if (bytes <= limit) parts.push(part)
      else {
        parts.length = 0
        reject(new MediaError('This file exceeds the upload size limit.', 413))
      }
    })
    req.on('end', () => accept(Buffer.concat(parts)))
    req.on('error', reject)
    req.on('aborted', () => reject(new MediaError('Upload cancelled.')))
  })
}

async function jsonBody(req: IncomingMessage) {
  try { return record(JSON.parse((await body(req, 1024 * 1024)).toString()) as unknown) }
  catch (error) { if (error instanceof MediaError) throw error; throw new MediaError('Invalid JSON request.') }
}

function json(res: ServerResponse, data: unknown, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  res.end(JSON.stringify(data))
}

function newFileName(input: string) {
  const name = basename(input.replaceAll('\\', '/')).trim()
  if (!name || name.length > 160 || hasControls(name)) throw new MediaError('Choose a file with a valid name.')
  return name
}

function errorCode(error: unknown) {
  return error && typeof error === 'object' && 'code' in error && typeof error.code === 'string'
    ? error.code : undefined
}

function containedBy(parent: string, child: string) {
  const fromParent = relative(parent, child)
  return !isAbsolute(fromParent) && fromParent !== '..' && !fromParent.startsWith('..\\') && !fromParent.startsWith('../')
}

export function studioMedia(): Plugin {
  return {
    name: 'studio-local-media',
    apply: 'serve',
    config(config) {
      const projectRoot = resolve(config.root ?? '.')
      const root = storageRoot(projectRoot)
      const publicRoot = config.publicDir === false ? undefined : resolve(projectRoot, config.publicDir || 'public')
      if (containedBy(root, projectRoot) || publicRoot && containedBy(publicRoot, root)) {
        throw new Error('Choose a dedicated Media Library directory outside the public directory.')
      }
      const privatePattern = normalizePath(root) + '/**'
      return {
        server: {
          fs: {
            deny: privateMediaFiles(root),
          },
          watch: { ignored: [privatePattern] },
        },
      }
    },
    configureServer(server) {
      const root = storageRoot(server.config.root)
      const limits = {
        bytes: boundedNumber(process.env.STUDIO_MEDIA_MAX_BYTES, 24 * 1024 * 1024, 64 * 1024 * 1024),
        dimension: boundedNumber(process.env.STUDIO_MEDIA_MAX_DIMENSION, 8000, 12000),
        pixels: boundedNumber(process.env.STUDIO_MEDIA_MAX_PIXELS, 40_000_000, 80_000_000),
      }
      const sessions = new Map<string, number>()
      const leases = new Map<string, Lease>()
      let indexed: Promise<Index> | undefined
      let sequencing: Promise<unknown> = Promise.resolve()

      function serial<T>(operation: () => Promise<T>) {
        const next = sequencing.then(operation)
        sequencing = next.catch(() => undefined)
        return next
      }

      function variantPath(asset: MediaAsset, id: string) {
        return asset.legacyPath
          ? join(root, 'legacy-thumbs', digest(Buffer.from(asset.id)) + '.webp')
          : join(root, asset.id, id + '.webp')
      }

      async function legacyAsset(entry: typeof legacyMedia[number]): Promise<StoredAsset> {
        const path = resolve(server.config.publicDir, entry.src)
        const source = await readFile(path)
        const descriptor = await sharp(source).metadata()
        const mime = mimeByFormat.get(descriptor.format ?? '')
        if (!mime || !descriptor.width || !descriptor.height) throw new Error('Unsupported legacy media: ' + entry.src)
        const signature = digest(source)
        const thumbnailDir = join(root, 'legacy-thumbs')
        await mkdir(thumbnailDir, { recursive: true })
        const thumbPath = join(thumbnailDir, digest(Buffer.from(entry.id)) + '.webp')
        const thumbKey = thumbPath + '.sha256'
        const existingKey = await readFile(thumbKey, 'utf8').catch(() => '')
        if (existingKey !== signature || !await stat(thumbPath).then(() => true, () => false)) {
          await sharp(source).autoOrient().resize({ width: 360, withoutEnlargement: true }).toColourspace('srgb')
            .webp({ quality: 78, alphaQuality: 100 }).toFile(thumbPath)
          await writeFile(thumbKey, signature)
        }
        const thumbnailBytes = await readFile(thumbPath)
        const thumbnail = await sharp(thumbnailBytes).metadata()
        const asset: StoredAsset = {
          id: entry.id, legacyPath: entry.src, digest: signature, filename: basename(entry.src), name: entry.label, alt: entry.label,
          folderId: entry.folderId, favorite: false, mime, width: descriptor.autoOrient.width, height: descriptor.autoOrient.height,
          bytes: source.length, addedAt: null, status: 'ready', variants: [
            { id: 'thumb', kind: 'thumbnail', width: thumbnail.width, height: thumbnail.height, bytes: thumbnailBytes.length, mime: 'image/webp' },
          ],
        }
        return asset
      }

      async function loadIndex(): Promise<Index> {
        let saved: Index = { assets: [], folders: mediaFolders }
        try { saved = JSON.parse(await readFile(join(root, 'index.json'), 'utf8')) as Index }
        catch (error) { if (errorCode(error) !== 'ENOENT') throw error }
        await mkdir(root, { recursive: true })
        const directories = await readdir(root, { withFileTypes: true })
        const storedIds = new Set(saved.assets.filter((asset) => !asset.legacyPath).map(({ id }) => id))
        for (const entry of directories) {
          if (!entry.isDirectory() || !entry.name.startsWith('.trash-')) continue
          const id = entry.name.slice('.trash-'.length)
          if (!uuid.test(id)) continue
          if (storedIds.has(id)) await rename(join(root, entry.name), join(root, id))
          else await rm(join(root, entry.name), { recursive: true, force: true })
        }
        try {
          const savedLeases = JSON.parse(await readFile(join(root, 'leases.json'), 'utf8')) as [string, Lease][]
          for (const [id, lease] of savedLeases) if (lease.expires > Date.now()) leases.set(id, lease)
        } catch (error) { if (errorCode(error) !== 'ENOENT') throw error }
        const legacy = await Promise.all(legacyMedia.map(legacyAsset))
        const assets = legacy.map((asset) => {
          const previous = saved.assets.find(({ id }) => id === asset.id)
          return previous ? { ...asset, name: previous.name, alt: previous.alt, folderId: previous.folderId, favorite: previous.favorite } : asset
        })
        return { assets: [...assets, ...saved.assets.filter(({ legacyPath }) => !legacyPath)], folders: saved.folders }
      }

      function index() {
        indexed ??= loadIndex().catch((error) => { indexed = undefined; throw error })
        return indexed
      }

      async function writeMetadata(filename: string, data: unknown) {
        const temporary = join(root, '.index-' + randomUUID() + '.tmp')
        try {
          await writeFile(temporary, JSON.stringify(data, null, 2))
          await rename(temporary, join(root, filename))
        } finally { await rm(temporary, { force: true }) }
      }

      async function save(next: Index) {
        await writeMetadata('index.json', next)
        indexed = Promise.resolve(next)
      }

      function publicAsset({ digest: fingerprint, ...asset }: StoredAsset): MediaAsset {
        void fingerprint
        return asset
      }

      function usage() {
        const results = [...publishedMediaUsage]
        for (const [id, lease] of leases) {
          if (lease.expires < Date.now()) leases.delete(id)
          else results.push(...lease.usage)
        }
        const seen = new Set<string>()
        return results.filter((entry) => {
          const key = JSON.stringify([entry.assetId, entry.key, entry.state])
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })
      }

      async function snapshot(): Promise<MediaSnapshot> {
        const data = await index()
        const storage = { originals: 0, variants: 0, thumbnails: 0 }
        for (const asset of data.assets) {
          storage.originals += asset.bytes
          for (const variant of asset.variants) storage[variant.kind === 'web' ? 'variants' : 'thumbnails'] += variant.bytes
        }
        return {
          assets: data.assets.map(publicAsset),
          folders: data.folders, usage: usage().filter((entry) => data.assets.some(({ id }) => id === entry.assetId)), storage, limits,
        }
      }

      function folder(data: Index, id: unknown) {
        if (typeof id !== 'string' || !data.folders.some((entry) => entry.id === id)) throw new MediaError('Choose an existing folder.')
        return id
      }

      async function upload(source: Buffer, filename: string, folderId: string) {
        const data = await index()
        folder(data, folderId)
        const signature = digest(source)
        const duplicate = data.assets.find((asset) => asset.digest === signature)
        if (duplicate) return { asset: publicAsset(duplicate), duplicate: true }
        const decoder = sharp(source, { failOn: 'warning', limitInputPixels: limits.pixels })
        const metadata = await decoder.metadata().catch((error: unknown) => {
          const message = error instanceof Error && /pixel limit/i.test(error.message)
            ? 'This image exceeds the decoded pixel limit.' : 'Choose a valid JPEG, PNG, or WebP raster image.'
          throw new MediaError(message)
        })
        const mime = mimeByFormat.get(metadata.format ?? '')
        if (!mime || (metadata.pages ?? 1) > 1) throw new MediaError('Only still JPEG, PNG, and WebP files are supported.')
        const { width, height } = metadata.autoOrient
        if (!width || !height || width > limits.dimension || height > limits.dimension || width * height > limits.pixels) {
          throw new MediaError('This image exceeds the decoded dimensions limit.')
        }
        const id = randomUUID()
        const working = join(root, '.upload-' + id)
        const final = join(root, id)
        await mkdir(working)
        const variants: MediaVariant[] = []
        try {
          const widths = [...new Set([2560, 1920, 1280, 960].map((size) => Math.min(size, width)))]
          const render = async (target: number, kind: 'web' | 'thumbnail', variantId: string) => {
            const result = await decoder.clone().autoOrient().resize({ width: target, withoutEnlargement: true }).toColourspace('srgb')
              .webp({ quality: kind === 'thumbnail' ? 78 : 87, alphaQuality: 100, effort: 4 })
              .toFile(join(working, variantId + '.webp'))
            variants.push({ id: variantId, width: result.width, height: result.height, bytes: result.size, mime: 'image/webp', kind })
          }
          for (const target of widths) await render(target, 'web', 'w' + target)
          if (width > 360) await render(360, 'thumbnail', 'thumb')
          await writeFile(join(working, 'original'), source)
          const asset: StoredAsset = {
            id, digest: signature, filename, name: filename, alt: '', folderId, favorite: false, mime,
            width, height, bytes: source.length, addedAt: new Date().toISOString(), status: 'ready', variants,
          }
          for (let attempt = 0; ; attempt++) {
            try {
              await rename(working, final)
              break
            } catch (error) {
              if (process.platform !== 'win32' || attempt >= 5 || !['EPERM', 'EBUSY', 'EACCES'].includes(errorCode(error) ?? '')) throw error
              await delay(25 * 2 ** attempt)
            }
          }
          try { await save({ ...data, assets: [...data.assets, asset] }) }
          catch (error) { await rm(final, { recursive: true, force: true }); throw error }
          return { asset: publicAsset(asset), duplicate: false }
        } catch (error) {
          server.config.logger.error('Media upload failed: ' + (error instanceof Error ? error.message : 'image processing error'))
          throw new MediaError('Image processing failed. Check the file and retry.', 422)
        } finally { await rm(working, { recursive: true, force: true }) }
      }

      async function act(action: Record<string, unknown>) {
        const current = await index()
        const next = structuredClone(current)
        if (action.type === 'folder') {
          const name = text(action.name, 60)
          const parentId = action.parentId === null ? null : folder(next, action.parentId)
          const target = action.id === undefined ? undefined : next.folders.find(({ id }) => id === action.id)
          if (action.id !== undefined && !target) throw new MediaError('Folder not found.', 404)
          if (target?.system) throw new MediaError('The supplied library folders are fixed.')
          for (let parent = parentId; parent; parent = next.folders.find(({ id }) => id === parent)?.parentId ?? null) {
            if (parent === target?.id) throw new MediaError('A folder cannot be moved into itself or a subfolder.')
          }
          if (next.folders.some((entry) => entry.id !== target?.id && entry.parentId === parentId && entry.name.toLowerCase() === name.toLowerCase())) {
            throw new MediaError('A folder with that name already exists here.')
          }
          if (target) Object.assign(target, { name, parentId })
          else next.folders.push({ id: randomUUID(), name, parentId })
        } else if (action.type === 'details') {
          const asset = next.assets.find(({ id }) => id === action.id)
          if (!asset) throw new MediaError('Image not found.', 404)
          asset.name = text(action.name, 160)
          asset.alt = text(action.alt, 240, false)
        } else {
          if (!Array.isArray(action.ids) || action.ids.length > 1000 || !action.ids.every((id) => typeof id === 'string')) throw new MediaError('Select valid images.')
          const items = next.assets.filter(({ id }) => action.ids instanceof Array && action.ids.includes(id))
          if (action.type === 'move') {
            const destination = folder(next, action.folderId)
            for (const item of items) item.folderId = destination
          } else if (action.type === 'favorite' && typeof action.favorite === 'boolean') {
            for (const item of items) item.favorite = action.favorite
          } else if (action.type === 'delete') {
            const references = new Set(usage().map(({ assetId }) => assetId))
            const eligible = items.filter(({ id, legacyPath }) => !legacyPath && !references.has(id))
            const marked: { from: string; to: string }[] = []
            try {
              for (const { id } of eligible) {
                const from = join(root, id)
                const to = join(root, '.trash-' + id)
                await rename(from, to)
                marked.push({ from, to })
              }
              next.assets = next.assets.filter((asset) => !eligible.includes(asset))
              await save(next)
            } catch (error) {
              await Promise.all(marked.map(({ from, to }) => rename(to, from)))
              throw error
            }
            await Promise.all(marked.map(({ to }) => rm(to, { recursive: true, force: true })))
            return { deleted: eligible.length, protected: items.length - eligible.length }
          } else throw new MediaError('Unsupported media action.')
        }
        await save(next)
        return {}
      }

      async function registerLease(owner: string, id: string, request: Record<string, unknown>) {
        if (!uuid.test(id) || !Array.isArray(request.usage) || request.usage.length > 6000) throw new MediaError('Invalid editor usage.')
        const registered = new Set((await index()).assets.map(({ id }) => id))
        const previous = leases.get(id)
        if (previous && previous.owner !== owner && sessions.has(previous.owner)) throw new MediaError('Invalid editor session.', 403)
        const newUsage = request.usage.map((entry: unknown): MediaUsage => {
          const { assetId, key, label, state } = record(entry)
          if (typeof assetId !== 'string' || !registered.has(assetId) || (state !== 'draft' && state !== 'history')) {
            throw new MediaError('An image is no longer available. Reopen the library to select another.', 409)
          }
          return { assetId, key: text(key, 160), label: text(label, 240), state }
        })
        if (newUsage.length) leases.set(id, { owner, usage: newUsage, expires: Date.now() + leaseMs })
        else leases.delete(id)
        await writeMetadata('leases.json', [...leases])
      }

      async function sendImage(req: IncomingMessage, res: ServerResponse, url: URL, route: string[], owner?: string) {
        const [kind, id, option] = route
        const asset = (await index()).assets.find((entry) => entry.id === id)
        if (!asset) throw new MediaError('Image not found.', 404)
        if (kind !== 'web' && !owner) throw new MediaError('Start the local media session first.', 401)
        let mime = asset.mime
        let file: string
        if (kind === 'original') {
          file = asset.legacyPath ? resolve(server.config.publicDir, asset.legacyPath) : join(root, asset.id, 'original')
        } else {
          const variants = asset.variants.filter((entry) => entry.kind === 'web').sort((a, b) => a.width - b.width)
          const requested = Number(url.searchParams.get('width'))
          const variant = kind === 'thumbnail'
            ? (asset.variants.find((entry) => entry.kind === 'thumbnail') ?? variants[0])
            : kind === 'variant' ? asset.variants.find((entry) => entry.id === option)
              : requested > 0 ? (variants.find((entry) => entry.width >= requested) ?? variants.at(-1))
                : variants.at(-1)
          if (!variant) throw new MediaError('Image version not found.', 404)
          mime = variant.mime
          file = variantPath(asset, variant.id)
        }
        const bytes = await readFile(file)
        res.writeHead(200, {
          'Content-Type': mime, 'Content-Length': bytes.length, 'X-Content-Type-Options': 'nosniff',
          'Cache-Control': kind === 'web' ? 'public, max-age=300' : 'private, no-store',
          ...(kind === 'original' || kind === 'variant' ? { 'Content-Disposition': "attachment; filename*=UTF-8''" + encodeURIComponent(kind === 'original' ? asset.filename : asset.filename.replace(/\.[^.]+$/, '') + '-' + option + '.webp') } : {}),
        })
        res.end(req.method === 'HEAD' ? undefined : bytes)
      }

      async function handle(req: IncomingMessage, res: ServerResponse) {
        const url = new URL(req.url ?? '/', 'http://' + req.headers.host)
        if (!hosts.has(url.hostname) || !loopbacks.has(req.socket.remoteAddress ?? '')) throw new MediaError('Media Library is available on loopback only.', 403)
        const route = url.pathname.slice(mediaApi.length + 1).split('/').map(decodeURIComponent)
        const [kind, id] = route
        const token = req.headers.cookie?.split(';').map((cookie) => cookie.trim()).find((cookie) => cookie.startsWith(cookieName + '='))?.slice(cookieName.length + 1)
        const owner = token && (sessions.get(token) ?? 0) > Date.now() ? token : undefined
        if ((req.method === 'GET' || req.method === 'HEAD') && ['web', 'original', 'variant', 'thumbnail'].includes(kind ?? '')) {
          return sendImage(req, res, url, route, owner)
        }
        if (req.method === 'POST' && (req.headers.origin !== url.origin || req.headers['sec-fetch-site'] !== 'same-origin')) {
          throw new MediaError('Open Website Studio on the local development address.', 403)
        }
        if (kind === 'session' && req.method === 'POST') {
          const session = owner ?? randomUUID()
          const expiry = Date.now() + 12 * 60 * 60_000
          for (const [key, until] of sessions) if (until < Date.now()) sessions.delete(key)
          sessions.set(session, expiry)
          res.setHeader('Set-Cookie', cookieName + '=' + session + '; Path=' + mediaApi + '; SameSite=Strict; HttpOnly')
          return json(res, { available: true })
        }
        if (!owner) throw new MediaError('Start the local media session first.', 401)
        if (kind === 'library' && req.method === 'GET') return json(res, await snapshot())
        if (kind === 'logout' && req.method === 'POST') {
          sessions.delete(owner)
          for (const [key, lease] of leases) if (lease.owner === owner) leases.delete(key)
          res.setHeader('Set-Cookie', cookieName + '=; Path=' + mediaApi + '; SameSite=Strict; HttpOnly; Max-Age=0')
          return json(res, {})
        }
        if (kind === 'upload' && req.method === 'POST') {
          const source = await body(req, limits.bytes)
          const filename = newFileName(url.searchParams.get('filename') ?? '')
          return json(res, await serial(() => upload(source, filename, url.searchParams.get('folder') ?? 'homepage')))
        }
        if (kind === 'action' && req.method === 'POST') {
          const action = await jsonBody(req)
          return json(res, await serial(() => act(action)))
        }
        if (kind === 'lease' && id && req.method === 'POST') {
          const request = await jsonBody(req)
          await serial(() => registerLease(owner, id, request))
          return json(res, {})
        }
        throw new MediaError('Media endpoint not found.', 404)
      }

      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith(mediaApi + '/')) { next(); return }
        void handle(req, res).catch((error: unknown) => {
          if (res.destroyed || res.headersSent) return
          if (error instanceof MediaError) json(res, { error: error.message }, error.code)
          else {
            server.config.logger.error(error instanceof Error ? error.message : 'Unknown media service failure')
            json(res, { error: 'The local media operation failed. Check the development server and retry.' }, 500)
          }
        })
      })
    },
  }
}
