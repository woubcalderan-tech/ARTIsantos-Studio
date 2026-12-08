import { useSyncExternalStore, type ReactNode } from 'react'
import { artworkImageUrl } from '../../lib/artwork-media'
import { paths } from '../../app/router/paths'
import { ArtworkImage } from '../../components/storefront/ArtworkImage'
import { EditorialCarousel } from '../../components/storefront/EditorialCarousel'
import { NewsletterSection } from '../../components/storefront/editorial'
import { StorefrontFooter, StorefrontHeader, StorefrontAnnouncement } from '../../components/storefront/navigation'
import { ButtonLink } from '../../components/ui/primitives'
import { editorialSlides, homepageContent } from '../../data/fixtures/homepage'
import type { PageDefinition, SectionDefinition, TemplateRevision } from '../../domain/contracts/template-content'
import { CraftsmanshipSection } from './CraftsmanshipSection'
import { CustomerBenefits, StudioIntroduction } from './HomepageClosing'
import { HomepageCollections } from './HomepageCollections'

type Content = typeof homepageContent
const portraitQuery = '(max-width: 780px)'

function subscribePortrait(onChange: () => void) {
  const media = window.matchMedia(portraitQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function Hero({ content }: { content: Content['hero'] }) {
  const portrait = useSyncExternalStore(subscribePortrait, () => window.matchMedia(portraitQuery).matches)
  const visibleImage = portrait ? content.portrait : content.desktop
  const accentStart = content.headlineAccent ? content.headline.indexOf(content.headlineAccent) : -1
  const accentEnd = accentStart + content.headlineAccent.length
  return <section className="home-hero" aria-labelledby="home-hero-title">
    <picture>
      <source media={portraitQuery} srcSet={artworkImageUrl(content.portrait.src, 960)} />
      <ArtworkImage src={content.desktop.src} alt={visibleImage.alt} style={{ objectPosition: visibleImage.focalPoint || undefined }} width={1800} height={680} fetchPriority="high" />
    </picture>
    <div className="home-hero-copy">
      <p className="eyebrow">{content.eyebrow}</p>
      <h1 id="home-hero-title">{accentStart < 0 ? content.headline : <>
        {content.headline.slice(0, accentStart)}<em>{content.headlineAccent}</em>
        {accentEnd < content.headline.length && <><br />{content.headline.slice(accentEnd)}</>}
      </>}</h1>
      <p className="home-hero-description">{content.description}</p>
      <div className="home-hero-actions">
        <ButtonLink className="home-hero-primary" to={content.primary.to}>{content.primary.label}</ButtonLink>
        <ButtonLink className="button-outline home-hero-secondary" to={content.secondary.to}>{content.secondary.label}</ButtonLink>
      </div>
    </div>
  </section>
}

type Entry = SectionDefinition<Content> & {
  render(content: Content): ReactNode
  thumbnail?: string
  closing?: boolean
}
export const homepageMedia = {
  hero: [
      { id: 'hero-desktop', label: 'Desktop hero image', variants: [
        { viewport: 'Above 780 px', aspectRatio: [24, 13], pixels: [1920, 1040], orientation: 'landscape', crop: 'focal-point' },
      ] },
      { id: 'hero-portrait', label: 'Tablet and mobile hero image', variants: [
        { viewport: 'Up to 620 px (portrait source)', aspectRatio: [13, 18], pixels: [780, 1080], orientation: 'portrait', crop: 'focal-point' },
        { viewport: '621–780 px (tablet crop from the same source)', aspectRatio: [3, 2], pixels: [1440, 960], orientation: 'landscape', crop: 'focal-point' },
      ] },
    ],
  collections: [{ id: 'category-card', label: 'Category card image', variants: [
      { viewport: 'Above 560 px', aspectRatio: [9, 10], pixels: [900, 1000], orientation: 'portrait', crop: 'focal-point' },
      { viewport: '560 px and below', aspectRatio: [1, 1], pixels: [800, 800], orientation: 'square', crop: 'focal-point' },
    ] }],
  featured: [{ id: 'slide-image', label: 'Featured collection image', variants: [
      { viewport: 'Wide desktop', aspectRatio: [7, 6], pixels: [1400, 1200], orientation: 'landscape', crop: 'focal-point' },
      { viewport: 'Tablet split layout', aspectRatio: [9, 10], pixels: [900, 1000], orientation: 'portrait', crop: 'focal-point' },
      { viewport: '680 px and below', aspectRatio: [14, 9], pixels: [1120, 720], orientation: 'landscape', crop: 'focal-point' },
    ] }],
  craftsmanship: [{ id: 'workshop-image', label: 'Workshop carousel image', variants: [
      { viewport: 'All viewports', aspectRatio: [4, 3], pixels: [1200, 900], orientation: 'landscape', crop: 'focal-point' },
    ] }],
} as const

export const homepageSections = [
  { id: 'announcement', type: 'announcement', label: 'Announcement', selector: '.store-announcement', scope: 'global', layouts: ['approved'], render: ({ globals }) => <StorefrontAnnouncement text={globals.announcement} /> },
  { id: 'header', type: 'navigation', label: 'Header and navigation', selector: '.store-header', scope: 'global', layouts: ['approved'], render: ({ globals }) => <StorefrontHeader content={globals} /> },
  { id: 'hero', type: 'hero', label: 'Hero', selector: '.home-hero', scope: 'page', layouts: ['approved'], thumbnail: homepageContent.hero.desktop.src,
    media: homepageMedia.hero, render: ({ hero }) => <Hero content={hero} /> },
  { id: 'collections', type: 'category-grid', label: 'The Collections', selector: '.home-collections', scope: 'page', layouts: ['approved'], thumbnail: 'images/categories/paper.webp',
    media: homepageMedia.collections, render: ({ collections }) => <HomepageCollections content={collections} /> },
  { id: 'featured', type: 'editorial-carousel', label: 'Featured Collection', selector: '.featured-carousel', scope: 'page', layouts: ['approved'], thumbnail: 'images/featured/natural-forms.webp',
    media: homepageMedia.featured, render: ({ featured }) => <EditorialCarousel slides={editorialSlides(featured.slides)} /> },
  { id: 'craftsmanship', type: 'workshops', label: 'The Hands Behind the Work', selector: '.craftsmanship', scope: 'page', layouts: ['approved'], thumbnail: 'images/workshops/resin-gold.webp',
    media: homepageMedia.craftsmanship, render: ({ craftsmanship }) => <CraftsmanshipSection content={craftsmanship} /> },
  { id: 'studio', type: 'introduction', label: 'The Studio introduction', selector: '.studio-intro', scope: 'page', layouts: ['approved'], closing: true, render: ({ studio }) => <StudioIntroduction content={studio} /> },
  { id: 'benefits', type: 'benefits', label: 'Customer benefits', selector: '.customer-benefits', scope: 'page', layouts: ['approved'], closing: true, render: ({ benefits }) => <CustomerBenefits content={benefits} /> },
  { id: 'newsletter', type: 'newsletter', label: 'Stay in the Art Loop', selector: '.newsletter', scope: 'page', layouts: ['approved'], closing: true, render: ({ newsletter }) => <NewsletterSection content={newsletter} /> },
  { id: 'footer', type: 'footer', label: 'Footer', selector: '.store-footer', scope: 'global', layouts: ['approved'], render: ({ globals }) => <StorefrontFooter content={globals.footer} /> },
] as const satisfies readonly Entry[]
export type HomepageSectionId = typeof homepageSections[number]['id']
export type HomepageRevision = TemplateRevision<Content, HomepageSectionId>
export const homepageDefinition: PageDefinition<Content, HomepageSectionId> = {
  id: paths.home,
  sections: homepageSections,
  defaults: homepageContent,
}
export const publishedHomepage: HomepageRevision = {
  pageId: homepageDefinition.id, status: 'published', version: 1, content: homepageDefinition.defaults,
  sections: homepageDefinition.sections.map(({ id }) => ({ id, visible: true, layout: 'approved' })),
}

export type HomepageContent = typeof homepageContent
export type HomepageDraft = Pick<HomepageRevision, 'content' | 'sections'>
export const approvedDraft: HomepageDraft = { content: publishedHomepage.content, sections: publishedHomepage.sections }

export const flexibleSections: readonly HomepageSectionId[] = ['collections', 'featured', 'craftsmanship']
export const protectedSections: readonly HomepageSectionId[] = ['header', 'footer']

export function homepageSectionVisible(draft: HomepageDraft, id: HomepageSectionId) {
  return id === 'announcement' ? draft.content.globals.announcementVisible
    : draft.sections.find((section) => section.id === id)?.visible ?? false
}
