import { isManagedImage } from '../domain/contracts/media.ts'
import type { ArtworkMedia } from '../domain/types/studio'

export function localArtworkMedia(name: string): ArtworkMedia {
  return { src: 'images/' + name + '.webp', alt: '' }
}

export function artworkImageUrl(src: string, width = 1280) {
  if (isManagedImage(src)) return src + '?width=' + width
  return /^(images|brand)\//.test(src) ? import.meta.env.BASE_URL + src : src
}
