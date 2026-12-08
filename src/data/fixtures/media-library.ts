import type { MediaFolder } from '../../domain/contracts/media.ts'
import { localStudioMedia } from './studio-media.ts'

export const mediaFolders: MediaFolder[] = [
  { id: 'homepage', name: 'Homepage', parentId: null },
  { id: 'hero', name: 'Hero', parentId: 'homepage' },
  { id: 'collections', name: 'Collections', parentId: null },
  { id: 'workshops', name: 'Workshops', parentId: null },
  { id: 'resin', name: 'Resin Studio', parentId: 'workshops' },
  { id: 'paper', name: 'Paper Workshop', parentId: 'workshops' },
  { id: 'paint', name: 'Paint Atelier', parentId: 'workshops' },
  { id: 'artwork', name: 'Artwork', parentId: null },
  { id: 'categories', name: 'Categories', parentId: null },
  { id: 'backgrounds', name: 'Backgrounds', parentId: null },
  { id: 'graphics', name: 'Icons & Graphics', parentId: null },
  { id: 'archive', name: 'Archive', parentId: null },
].map((folder) => ({ ...folder, system: true }))

function legacyFolder(src: string) {
  if (src.startsWith('images/hero')) return 'hero'
  if (src.startsWith('images/categories/')) return 'categories'
  if (src.startsWith('images/featured/')) return 'collections'
  if (src.includes('/resin-')) return 'resin'
  if (src.includes('/paper-')) return 'paper'
  if (src.startsWith('images/workshops/')) return 'paint'
  if (src === 'images/shore.webp') return 'archive'
  if (src === 'images/studio.webp') return 'backgrounds'
  return 'artwork'
}

export const legacyMedia = [
  ...localStudioMedia.map(({ src, label }) => ({ id: 'legacy:' + src, src, label, folderId: legacyFolder(src) })),
  ...['artisantos-logo.webp', 'icon-16.png', 'icon-32.png', 'icon-180.png', 'icon-192.png', 'icon-512.png'].map((name) => ({
    id: 'legacy:brand/' + name, src: 'brand/' + name, label: name, folderId: 'graphics',
  })),
]
