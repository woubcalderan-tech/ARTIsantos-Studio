import type { Artwork } from './types/studio'

export const merchandiseCategories = {
  prints: 'Fine Art Prints',
  papierMache: 'Papier-Mâché Art',
  originals: 'Original Art',
  furniture: 'Restored Furniture',
  milkPaint: 'Milk Paint Products',
} as const

export type MerchandiseCategory = keyof typeof merchandiseCategories

export function selectCategory(query: string | null) {
  const name = query?.normalize('NFC').trim().toLowerCase()
  if (name === 'resin paintings') return 'originals'
  if (name === 'limited editions') return 'limited-editions'
  return (Object.keys(merchandiseCategories) as MerchandiseCategory[])
    .find((category) => merchandiseCategories[category].toLowerCase() === name)
}

export function inCategory(artwork: Artwork, category: MerchandiseCategory | 'limited-editions') {
  if (category === 'limited-editions') return artwork.variants.some(({ kind }) => kind === 'limited-edition')
  if (artwork.category) return artwork.category === category
  return artwork.variants.some(({ kind }) =>
    (category === 'prints' && (kind === 'print' || kind === 'limited-edition')) ||
    (category === 'originals' && kind === 'original'),
  )
}
