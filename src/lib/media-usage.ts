import type { MediaUsage } from '../domain/contracts/media.ts'
import { managedImageId } from '../domain/contracts/media.ts'
import { artworks, collections } from '../data/fixtures/catalog.ts'
import { editorialSlides, homepageContent } from '../data/fixtures/homepage.ts'
import { localArtworkMedia } from './artwork-media.ts'

type Content = typeof homepageContent

export function homepageMediaUsage(content: Content, state: MediaUsage['state']): MediaUsage[] {
  function reference(src: string, key: string, label: string): MediaUsage {
    return { assetId: managedImageId(src) ?? 'legacy:' + src, key: 'home:' + key, label: 'Homepage / ' + label, state }
  }
  return [
    reference(content.hero.desktop.src, 'hero-desktop', 'Hero / Desktop'),
    reference(content.hero.portrait.src, 'hero-mobile', 'Hero / Tablet and mobile'),
    ...content.collections.cards.map((card) => reference(card.override?.src ?? localArtworkMedia(card.image).src, 'category:' + card.id, 'The Collections / ' + card.title)),
    ...editorialSlides(content.featured.slides).map((slide) => reference(slide.media.src, 'featured:' + slide.id, 'Featured Collection / ' + slide.title)),
    ...content.craftsmanship.workshops.flatMap((workshop) => workshop.images.map((image, index) =>
      reference(image.src, workshop.id + ':' + image.id, 'The Hands Behind the Work / ' + workshop.title + ' / Image ' + (index + 1)),
    )),
  ]
}

export const publishedMediaUsage: MediaUsage[] = [
  ...homepageMediaUsage(homepageContent, 'published'),
  ...artworks.map(({ id, title, media }) => ({ assetId: 'legacy:' + media.src, key: 'art:' + id, label: 'Artwork / ' + title, state: 'published' as const })),
  ...collections.map(({ id, title, media }) => ({ assetId: 'legacy:' + media.src, key: 'collection:' + id, label: 'Collections / ' + title, state: 'published' as const })),
  ...['icon-16.png', 'icon-32.png', 'icon-180.png', 'icon-192.png', 'icon-512.png'].map((name) => ({
    assetId: 'legacy:brand/' + name, key: 'brand:' + name, label: 'Site branding / ' + name, state: 'published' as const,
  })),
]
