import type { Collection } from '../../domain/types/studio'
import { localArtworkMedia } from '../../lib/artwork-media.ts'

type FeaturedCollection = Collection & { accent: string; focalPoint?: string }

export const featuredCollections = [
  {
    id: 'col-03', slug: 'natural-forms', title: 'Natural Forms', accent: 'Forms',
    description: 'Sculptural expressions inspired by the organic beauty of nature. Layers of resin settle at their own pace, so every surface carries its own currents of light and gold.',
    media: { ...localArtworkMedia('featured/natural-forms'), alt: 'Ivory and translucent resin with flowing veins of gold' },
    artworkIds: [],
  },
  {
    id: 'col-04', slug: 'organic-expressions', title: 'Organic Expressions', accent: 'Expressions',
    description: 'Hand-shaped sculptural forms that celebrate the quiet beauty of natural materials. Each texture reveals the delicate relationship between craftsmanship, simplicity and organic movement.',
    media: { ...localArtworkMedia('featured/organic-expressions'), alt: 'A cream papier-mâché sculpture with flowing folds and tactile paper fibers' },
    focalPoint: 'center 42%', preview: true, artworkIds: [],
  },
  {
    id: 'col-05', slug: 'timeless-patina', title: 'Timeless Patina', accent: 'Patina',
    description: 'Thoughtfully restored surfaces that honor the character of time. Layers of natural milk paint bring renewed depth, warmth and individuality to every piece.',
    media: { ...localArtworkMedia('categories/wood'), alt: 'A close-up of weathered cream-painted wood with visible grain and board seams' },
    preview: true, artworkIds: [],
  },
] as const satisfies readonly [FeaturedCollection, ...FeaturedCollection[]]
