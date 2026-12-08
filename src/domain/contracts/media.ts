export const mediaApi = '/__studio-media'

export type ImageMime = 'image/jpeg' | 'image/png' | 'image/webp'
export type ProcessingStatus = 'pending' | 'processing' | 'ready' | 'failed'
export interface MediaFolder { id: string; name: string; parentId: string | null; system?: boolean }
export interface MediaVariant {
  id: string
  width: number
  height: number
  bytes: number
  mime: ImageMime
  kind: 'web' | 'thumbnail'
}
export interface MediaAsset {
  id: string
  filename: string
  name: string
  alt: string
  folderId: string
  favorite: boolean
  mime: ImageMime
  width: number
  height: number
  bytes: number
  addedAt: string | null
  status: ProcessingStatus
  variants: MediaVariant[]
  legacyPath?: string
}
export interface MediaUsage {
  assetId: string
  key: string
  label: string
  state: 'published' | 'draft' | 'history'
}
export interface MediaSnapshot {
  assets: MediaAsset[]
  folders: MediaFolder[]
  usage: MediaUsage[]
  storage: { originals: number; variants: number; thumbnails: number }
  limits: { bytes: number; dimension: number; pixels: number }
}
export type MediaAction =
  | { type: 'folder'; id?: string; name: string; parentId: string | null }
  | { type: 'move'; ids: string[]; folderId: string }
  | { type: 'favorite'; ids: string[]; favorite: boolean }
  | { type: 'details'; id: string; name: string; alt: string }
  | { type: 'delete'; ids: string[] }

export interface MediaUploadResult { asset: MediaAsset; duplicate: boolean }
export interface MediaService {
  list(): Promise<MediaSnapshot>
  upload(file: File, folderId: string, signal: AbortSignal, progress: (fraction: number) => void): Promise<MediaUploadResult>
  act(action: MediaAction): Promise<{ deleted?: number; protected?: number }>
  lease(id: string, usage: MediaUsage[]): Promise<void>
}

export function mediaReference(asset: MediaAsset) {
  return asset.legacyPath ?? mediaApi + '/web/' + asset.id
}

export function isManagedImage(src: string) {
  return /^\/__studio-media\/web\/[a-f\d-]{36}$/.test(src)
}

export function managedImageId(src: string) {
  return isManagedImage(src) ? src.split('/').at(-1) : undefined
}

export function imageOrientation(width: number, height: number) {
  return width === height ? 'Square' : width > height ? 'Landscape' : 'Portrait'
}

export function imageRatio(width: number, height: number) {
  let x = width
  let y = height
  while (y) [x, y] = [y, x % y]
  return width / x + ':' + height / x
}
