import type { StudioServices } from '../../domain/contracts/services'
import { assertCatalog } from '../../domain/validation/artwork'
import { artworks, collections } from '../fixtures/catalog'

assertCatalog(artworks)

export const services: StudioServices = {
  catalog: {
    async list() { return artworks.filter(({ publication }) => publication === 'published') },
    async archive() { return artworks.filter(({ publication }) => publication === 'archived') },
    async findBySlug(slug) { return artworks.find((artwork) => artwork.slug === slug && artwork.publication !== 'draft') },
  },
  collections: {
    async list() { return collections },
    async findBySlug(slug) { return collections.find((collection) => collection.slug === slug) },
  },
  account: { async currentCustomer() { return null } },
  ...(import.meta.env.DEV ? {
    admin: { async dashboard() { return (await import('../fixtures/admin')).dashboard } },
  } : {}),
}
