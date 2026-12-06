import { describe, expect, it } from 'vitest'
import { services } from '../../src/data/adapters/fixtures'
import { artworks } from '../../src/data/fixtures/catalog'
import { assertCatalog, isPurchaseEligible } from '../../src/domain/validation/artwork'

describe('catalog fixture boundaries', () => {
  it('resolves original, print and limited-edition fixtures', async () => {
    for (const [slug, kind] of [['luminous-path', 'original'], ['still-waters', 'print'], ['gilded-tide', 'limited-edition']]) {
      const artwork = await services.catalog.findBySlug(slug!)
      expect(artwork?.variants[0].kind).toBe(kind)
      expect(artwork && isPurchaseEligible(artwork, artwork.variants[0])).toBe(true)
    }
  })

  it('keeps sold originals in the archive and excludes sold and inquiry pieces from purchase eligibility', async () => {
    const [sold] = await services.catalog.archive()
    const inquiry = await services.catalog.findBySlug('coastal-light')
    if (!sold || !inquiry) throw new Error('Expected sold and inquiry fixtures')
    expect((await services.catalog.list()).some(({ id }) => id === sold.id)).toBe(false)
    expect(isPurchaseEligible(sold, sold.variants[0])).toBe(false)
    expect(isPurchaseEligible(inquiry, inquiry.variants[0])).toBe(false)
    expect(inquiry.variants[0].pricing).toEqual({ kind: 'inquiry' })
  })

  it('rejects duplicate catalog identifiers, excess original inventory and fractional cents', () => {
    const original = artworks[0]!
    const variant = original.variants[0]
    expect(() => assertCatalog([original, original])).toThrow('Duplicate artwork slug')
    expect(() => assertCatalog([original, { ...original, slug: 'another-piece' }])).toThrow('Duplicate SKU')
    expect(() => assertCatalog([{ ...original, variants: [{ ...variant, inventory: { ...variant.inventory, availableUnits: 2 } }] }])).toThrow('more than one')
    expect(() => assertCatalog([{ ...original, variants: [{ ...variant, pricing: { kind: 'fixed', amount: { cents: 10.1, currency: 'USD' } } }] }])).toThrow('Invalid fixed price')
  })

  it('resolves collections and handles unknown slugs', async () => {
    expect(await services.collections.findBySlug('coastal-essence')).toMatchObject({ title: 'Coastal Essence' })
    expect(await services.collections.findBySlug('unknown')).toBeUndefined()
    expect(await services.catalog.findBySlug('unknown')).toBeUndefined()
    expect(await services.account.currentCustomer()).toBeNull()
  })
})
