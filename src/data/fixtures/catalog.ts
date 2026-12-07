import type { Artwork, ArtworkKind, Collection, Pricing } from '../../domain/types/studio'
import { featuredCollections } from './featured-collections.ts'
import { usd } from '../../lib/format.ts'
import { localArtworkMedia as placeholder } from '../../lib/artwork-media.ts'

function piece(id: string, slug: string, title: string, texture: string, kind: ArtworkKind, cents: number | null, units: number): Artwork {
  const pricing: Pricing = cents === null ? { kind: 'inquiry' } : { kind: 'fixed', amount: usd(cents) }
  return {
    id, slug, title, description: 'Fictional artwork for reviewing the catalog and detail layouts.',
    publication: units === 0 ? 'archived' : 'published', media: placeholder(texture),
    variants: [{
      id: id + '-01', sku: 'AS-' + id, kind, pricing,
      inventory: { availableUnits: units, status: units === 0 ? 'sold' : 'available' },
    }],
  }
}

export const artworks: readonly Artwork[] = [
  piece('001', 'luminous-path', 'Luminous Path', 'luminous', 'original', 132500, 1),
  piece('002', 'textured-calm', 'Textured Calm', 'folds', 'original', 105000, 1),
  piece('003', 'coastal-light', 'Coastal Light', 'horizon', 'original', null, 1),
  piece('004', 'still-waters', 'Still Waters', 'waters', 'print', 46000, 24),
  piece('005', 'gilded-tide', 'Gilded Tide', 'gilded', 'limited-edition', 64000, 6),
  piece('006', 'low-tide-study', 'Low Tide Study', 'shore', 'original', 120000, 0),
]

export const collections: readonly Collection[] = [
  { id: 'col-01', slug: 'coastal-essence', title: 'Coastal Essence',
    description: 'A serene collection inspired by the textures, tones and natural rhythm of the coast.',
    media: placeholder('shore'), artworkIds: ['003', '004', '005'] },
  { id: 'col-02', slug: 'material-studies', title: 'Material Studies',
    description: 'A study in layered surfaces, quiet forms and the warmth of natural materials.',
    media: placeholder('luminous'), artworkIds: ['001', '002', '005'] },
  ...featuredCollections,
]
