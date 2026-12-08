import { artworkPath, collectionPath, commissionInquiryPath, paths, shopCategoryPath } from '../../app/router/paths'
import { artworks, collections } from '../../data/fixtures/catalog'
import { homepageContent } from '../../data/fixtures/homepage'
import { isManagedImage } from '../../domain/contracts/media'
import { legacyMedia } from '../../data/fixtures/media-library'
import { focalPositions } from '../../data/fixtures/studio-media'
import { merchandiseCategories, type MerchandiseCategory } from '../../domain/catalog-categories'
import { approvedDraft, flexibleSections, protectedSections, type HomepageDraft } from './registry'

const editorialRoutes = [
  ['Home', paths.home], ['Shop', paths.shop], ['Collections', paths.collections], ['Archive', paths.archive],
  ['The Studio', paths.about], ['Journal', paths.journal], ['Contact', paths.contact], ['Inquiries', paths.inquiries],
  ['Bespoke commissions', commissionInquiryPath], ['FAQ', paths.faq], ['Shipping and returns', paths.shipping],
  ['Privacy', paths.privacy], ['Terms', paths.terms],
] as const

export const studioDestinations = [
  ...editorialRoutes,
  ...(Object.keys(merchandiseCategories) as MerchandiseCategory[]).map((id) => [merchandiseCategories[id], shopCategoryPath(id)] as const),
  ...collections.map(({ title, slug }) => [title, collectionPath(slug)] as const),
  ...artworks.filter(({ publication }) => publication !== 'draft').map(({ title, slug }) => [title, artworkPath(slug)] as const),
  ...homepageContent.craftsmanship.workshops.map(({ title, to }) => [title, to] as const),
] as const

const destinations = new Set<string>([
  ...studioDestinations.map(([, to]) => to),
  ...homepageContent.globals.footer.groups.flatMap(({ links }) => links.map(({ to }) => to)),
])
const imageSources = new Set(legacyMedia.map(({ src }) => src))
const validPositions = new Set<string>(focalPositions.map(([value]) => value))
const collectionIds = new Set(collections.map(({ id }) => id))

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, optional = false): value is string {
  return typeof value === 'string' && value.length <= 320 && (optional || value.trim().length > 0)
}

function media(value: unknown, workshop = false) {
  if (!record(value)) return false
  const keys = workshop ? ['id', 'src', 'alt', 'focalPoint'] : ['src', 'alt', 'focalPoint']
  return Object.keys(value).every((key) => keys.includes(key))
    && (!workshop || typeof value.id === 'string' && /^[\w/-]{1,90}$/.test(value.id))
    && typeof value.src === 'string' && (imageSources.has(value.src) || import.meta.env.DEV && isManagedImage(value.src))
    && text(value.alt, true)
    && (value.focalPoint === undefined || typeof value.focalPoint === 'string' && validPositions.has(value.focalPoint))
}

function unique(values: readonly unknown[]) {
  return new Set(values).size === values.length
}

function sameIds(original: readonly { id: string }[], next: readonly { id: string }[], reorder = false) {
  return original.length === next.length && unique(next.map(({ id }) => id))
    && next.every(({ id }, index) => reorder ? original.some((entry) => entry.id === id) : original[index]?.id === id)
}

function matchesContent(value: unknown, baseline: unknown, key = ''): boolean {
  if (key === 'override') return value === null || media(value)
  if (key === 'desktop' || key === 'portrait') return media(value)
  if (key === 'images') return Array.isArray(value) && value.length > 0 && value.length <= 12
    && value.every((image) => media(image, true)) && unique(value.map((image) => image.id))
  if (key === 'to') return typeof value === 'string' && destinations.has(value)
  if (key === 'collectionId') return typeof value === 'string' && collectionIds.has(value)
  if (typeof baseline === 'boolean') return typeof value === 'boolean'
  if (typeof baseline === 'string') return text(value, key === 'accent' || key === 'headlineAccent')
  if (Array.isArray(baseline)) {
    if (!Array.isArray(value)) return false
    if (key === 'slides') return value.length > 0 && value.length <= homepageContent.featured.slides.length
      && value.every((entry) => matchesContent(entry, baseline[0])) && unique(value.map((entry) => entry.collectionId))
    return value.length === baseline.length && value.every((entry, index) => matchesContent(entry, baseline[index]))
  }
  if (!record(value) || !record(baseline)) return false
  const entries = Object.entries(baseline)
  return entries.length === Object.keys(value).length && entries.every(([name, exemplar]) => matchesContent(value[name], exemplar, name))
}

export function validHomepageDraft(value: unknown): value is HomepageDraft {
  if (!record(value) || Object.keys(value).length !== 2 || !matchesContent(value.content, homepageContent) || !Array.isArray(value.sections)) return false
  const candidate = value as unknown as HomepageDraft
  const { sections, content } = candidate
  if (!sections.every((section) => record(section) && Object.keys(section).length === 3 && typeof section.id === 'string'
    && typeof section.visible === 'boolean' && section.layout === 'approved')) return false
  if (!sameIds(approvedDraft.sections, sections, true)) return false
  if (!sections.every(({ id, visible }, index) => {
    const original = approvedDraft.sections[index]?.id
    return (visible || id !== 'announcement' && !protectedSections.includes(id)) &&
      (id === original || Boolean(original && flexibleSections.includes(original) && flexibleSections.includes(id)))
  })) return false
  if (!sameIds(homepageContent.globals.navigation, content.globals.navigation, true)
      || !sameIds(homepageContent.globals.footer.groups, content.globals.footer.groups)
      || !sameIds(homepageContent.collections.cards, content.collections.cards, true)
      || !sameIds(homepageContent.craftsmanship.workshops, content.craftsmanship.workshops)
      || !sameIds(homepageContent.benefits.items, content.benefits.items)) return false
  if (!content.collections.cards.every(({ id, image }) => homepageContent.collections.cards.find((card) => card.id === id)?.image === image)) return false
  return content.globals.footer.groups.every((group, index) => {
    const original = homepageContent.globals.footer.groups[index]
    return Boolean(original && sameIds(original.links, group.links)
      && (group.id !== 'care' || group.links.every((link, position) => original.links[position]?.to === link.to)))
  })
}
