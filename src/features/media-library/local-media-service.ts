import { mediaApi, type MediaAction, type MediaService, type MediaSnapshot, type MediaUploadResult } from '../../domain/contracts/media'
import { demoSession } from '../../app/providers/demo-session'

let session: Promise<void> | undefined

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(mediaApi + path, init)
  const result = await response.json()
  if (!response.ok) {
    if (response.status === 401) session = undefined
    throw new Error(result.error ?? 'The media service could not complete the request.')
  }
  return result as T
}

function ensureSession() {
  if (!demoSession.active()) return Promise.reject(new Error('Open the local Admin Central demo first.'))
  session ??= request('/session', { method: 'POST' }).then(() => undefined).catch((error) => {
    session = undefined
    throw error
  })
  return session
}

function json(value: unknown): RequestInit {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) }
}

async function authorized<T>(path: string, init?: RequestInit) {
  await ensureSession()
  try { return await request<T>(path, init) }
  catch (error) {
    if (session) throw error
    await ensureSession()
    return request<T>(path, init)
  }
}

export const mediaService: MediaService = {
  async list() {
    return authorized<MediaSnapshot>('/library')
  },
  async upload(file, folderId, signal, progress) {
    await ensureSession()
    if (signal.aborted) throw new DOMException('Upload cancelled.', 'AbortError')
    return new Promise<MediaUploadResult>((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      const abort = () => xhr.abort()
      xhr.open('POST', mediaApi + '/upload?' + new URLSearchParams({ filename: file.name, folder: folderId }))
      xhr.responseType = 'json'
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) progress(event.loaded / event.total)
      }
      xhr.upload.onload = () => progress(1)
      xhr.onload = () => {
        if (xhr.status === 401) session = undefined
        if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.response as MediaUploadResult)
        else reject(new Error(xhr.response?.error ?? 'Upload failed. Try again.'))
      }
      xhr.onerror = () => reject(new Error('The upload connection was interrupted.'))
      xhr.onabort = () => reject(new DOMException('Upload cancelled.', 'AbortError'))
      xhr.onloadend = () => signal.removeEventListener('abort', abort)
      signal.addEventListener('abort', abort, { once: true })
      xhr.send(file)
    })
  },
  async act(action: MediaAction) {
    return authorized('/action', json(action))
  },
  async lease(id, usage) {
    await authorized('/lease/' + id, { ...json({ usage }), keepalive: usage.length === 0 })
  },
}

export function assetUrl(kind: 'thumbnail' | 'original' | 'variant', id: string, variant?: string) {
  return mediaApi + '/' + kind + '/' + encodeURIComponent(id) + (variant ? '/' + encodeURIComponent(variant) : '')
}
