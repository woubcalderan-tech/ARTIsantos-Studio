import type { ArtworkMedia } from '../domain/types/studio'

export function localArtworkMedia(name: string): ArtworkMedia {
  return { src: 'images/' + name + '.webp', alt: '' }
}
