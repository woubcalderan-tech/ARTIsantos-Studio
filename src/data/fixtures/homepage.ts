import { collectionPath, studioWorkshopPath, commissionInquiryPath, paths, shopCategoryPath } from '../../app/router/paths.ts'
import { merchandiseCategories } from '../../domain/catalog-categories.ts'
import type { EditorialSlide } from '../../components/storefront/EditorialCarousel'
import { localArtworkMedia } from '../../lib/artwork-media.ts'
import { collections } from './catalog.ts'
import { storefrontGlobals } from './storefront-globals.ts'
import type { EditableImage } from '../../domain/contracts/template-content'
import { featuredCollections } from './featured-collections.ts'
import { workshops } from './workshops.ts'

export interface CategoryPresentation {
  id: string
  title: string
  image: string
  to: string
  description: string
  label: string
  override: EditableImage | null
}

const categoryDefaults = [
  {
    id: 'prints', title: merchandiseCategories.prints, image: 'categories/paper', to: shopCategoryPath('prints'),
    description: 'Archival prints of our originals, made so the texture of each piece carries onto paper.',
    label: 'SHOP PRINTS',
  },
  {
    id: 'papierMache', title: merchandiseCategories.papierMache, image: 'categories/papier', to: shopCategoryPath('papierMache'),
    description: 'Sculptural forms shaped by hand from paper and natural pigments.',
    label: 'SHOP PAPIER-MÂCHÉ',
  },
  {
    id: 'originals', title: merchandiseCategories.originals, image: 'hero', to: shopCategoryPath('originals'),
    description: 'One-of-a-kind resin paintings. Once a piece is sold, it moves to our gallery archive.',
    label: 'SHOP ORIGINALS',
  },
  {
    id: 'furniture', title: merchandiseCategories.furniture, image: 'categories/wood', to: shopCategoryPath('furniture'),
    description: 'Pieces given a second life with hand-applied milk paint that lets the wood grain breathe.',
    label: 'SHOP FURNITURE',
  },
  {
    id: 'milkPaint', title: merchandiseCategories.milkPaint, image: 'categories/paint', to: shopCategoryPath('milkPaint'),
    description: 'The same natural milk paints we use in the studio, ready for your own projects.',
    label: 'SHOP MILK PAINT',
  },
  {
    id: 'commissions', title: 'Bespoke Commissions', image: 'folds', to: commissionInquiryPath,
    description: 'Custom-made artwork created in close collaboration for your space, palette, or story.',
    label: 'INQUIRE NOW',
  },
]

export const collectionCards: CategoryPresentation[] = categoryDefaults.map((card) => ({ ...card, override: null }))

const benefits = [
  {
    id: 'packing',
    title: 'Packed with care',
    description: 'Each artwork is wrapped and boxed by hand in our studio before it ships to you within the US.',
  },
  {
    id: 'checkout',
    title: 'Secure checkout',
    description: 'Pay by card as a guest or with an account, and follow your order from the studio to your door.',
  },
  {
    id: 'care',
    title: 'Made to last',
    description: 'Every piece comes with care guidance so its surface and colour stay true for years.',
  },
] satisfies { id: 'packing' | 'checkout' | 'care'; title: string; description: string }[]

export interface FeaturedPresentation {
  collectionId: string
  title: string
  accent: string
  eyebrow: string
  description: string
  label: string
  to: string
  override: EditableImage | null
}

export function featuredPresentation(collectionId: string): FeaturedPresentation {
  const collection = collections.find(({ id }) => id === collectionId)
  const approved = featuredCollections.find(({ id }) => id === collectionId)
  return {
    collectionId, title: collection?.title ?? '', accent: approved?.accent ?? '',
    eyebrow: 'FEATURED COLLECTION', description: collection?.description ?? '',
    label: 'VIEW THE COLLECTION', to: collection ? collectionPath(collection.slug) : paths.collections,
    override: null,
  }
}

export function editorialSlides(slides: readonly FeaturedPresentation[]): EditorialSlide[] {
  return slides.flatMap(({ collectionId, override, ...presentation }) => {
    const collection = collections.find(({ id }) => id === collectionId)
    const approved = featuredCollections.find(({ id }) => id === collectionId)
    if (!collection) return []
    return [{
      ...presentation, id: collectionId, media: override ? { src: override.src, alt: override.alt } : collection.media,
      preview: collection.preview,
      focalPoint: override ? override.focalPoint || undefined : approved && 'focalPoint' in approved ? approved.focalPoint : undefined,
    }]
  })
}

export const homepageContent = {
  globals: storefrontGlobals,
  hero: {
    eyebrow: 'THE ART OF EXPRESSION',
    headline: 'The extraordinary awaits.',
    headlineAccent: 'extraordinary',
    description: 'Original art, papier-mâché, fine art prints and milk-painted furniture — made by hand in San Diego.',
    primary: { label: 'EXPLORE THE ART', to: String(paths.shop) },
    secondary: { label: 'VIEW COLLECTIONS', to: String(paths.collections) },
    desktop: { ...localArtworkMedia('hero'), focalPoint: '' },
    portrait: { ...localArtworkMedia('hero-portrait'), focalPoint: '' },
  },
  collections: {
    eyebrow: 'THE COLLECTIONS',
    heading: 'Six ways to bring',
    emphasis: 'art',
    ending: 'home',
    cards: collectionCards,
  },
  featured: { slides: featuredCollections.map(({ id }) => featuredPresentation(id)) },
  craftsmanship: {
    heading: 'The hands behind the work',
    description: 'Every piece begins and ends in our studio. Traditional, patient techniques meet modern minimalist forms — three disciplines, one slow-made standard.',
    workshops: workshops.map(({ id, title, description, label, images }) => ({
      id, title: String(title), description: String(description), label: String(label),
      to: studioWorkshopPath(id), images: [...images],
    })),
  },
  studio: {
    eyebrow: 'THE STUDIO',
    leading: 'Bridging',
    emphasis: 'raw craft',
    middle: 'and quiet',
    ending: 'luxury',
    description: 'ARTIsantos Studio is an independent art studio in San Diego, devoted to handcrafted artwork that blends texture, material and emotion into timeless pieces — each one a deliberate pause from mass production.',
    label: 'Discover our story',
    to: paths.about as string,
  },
  benefits: { heading: 'Customer benefits', items: benefits },
  newsletter: {
    heading: 'Stay in the',
    emphasis: 'Art Loop',
    description: 'New arrivals, collection previews and studio notes — straight to your inbox.',
    placeholder: 'Enter your email address',
    label: 'Subscribe',
  },
}
