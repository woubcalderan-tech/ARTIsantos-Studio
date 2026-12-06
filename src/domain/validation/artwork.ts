import type { Artwork, ArtworkVariant } from '../types/studio'

export function isPurchaseEligible(artwork: Artwork, variant: ArtworkVariant): boolean {
  return artwork.publication === 'published' && variant.pricing.kind === 'fixed'
    && variant.inventory.status === 'available' && variant.inventory.availableUnits > 0
}

export function assertCatalog(artworks: readonly Artwork[]) {
  const slugs = new Set<string>()
  const skus = new Set<string>()
  for (const artwork of artworks) {
    if (slugs.has(artwork.slug)) throw new Error('Duplicate artwork slug')
    slugs.add(artwork.slug)
    let originalUnits = 0
    for (const { sku, pricing, kind, inventory } of artwork.variants) {
      if (skus.has(sku)) throw new Error('Duplicate SKU')
      skus.add(sku)
      const { availableUnits, status } = inventory
      if (!Number.isSafeInteger(availableUnits) || availableUnits < 0
        || (status === 'available') !== (availableUnits > 0)) throw new Error('Invalid inventory')
      if (kind === 'original') originalUnits += availableUnits
      if (pricing.kind === 'fixed' && (!Number.isSafeInteger(pricing.amount.cents) || pricing.amount.cents <= 0)) {
        throw new Error('Invalid fixed price')
      }
    }
    if (originalUnits > 1) throw new Error('Artwork has more than one available original')
  }
}
