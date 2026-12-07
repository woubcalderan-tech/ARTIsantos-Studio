import { Link, useLoaderData, useSearchParams } from 'react-router-dom'
import { paths } from '../../app/router/paths'
import { ArtworkImage } from '../../components/storefront/ArtworkImage'
import { ArtworkGrid, CollectionCard } from '../../components/storefront/gallery'
import { Breadcrumb, ButtonLink, Container, EmptyState, PageHeader } from '../../components/ui/primitives'
import { inCategory, merchandiseCategories, selectCategory } from '../../domain/catalog-categories'
import type { Artwork, Collection } from '../../domain/types/studio'
import { formatMoney } from '../../lib/format'
import { StoreNotFound } from '../support/SupportPages'

export function CatalogPage({ archive = false }: { archive?: boolean }) {
  const artworks = useLoaderData<readonly Artwork[]>()
  const [params] = useSearchParams()
  const category = archive ? undefined : selectCategory(params.get('category'))
  const categoryTitle = category === 'limited-editions' ? 'Limited Editions' : category && merchandiseCategories[category]
  const visibleArtworks = category ? artworks.filter((artwork) => inCategory(artwork, category)) : artworks
  return <Container className="store-page">
    <Breadcrumb previous={{ to: paths.home, label: 'Home' }} current={archive ? 'Archive' : 'Shop'} />
    <PageHeader title={archive ? 'Artwork archive' : 'Shop'} description={archive ? 'Fictional sold originals for reviewing the archive layout.' : 'Explore sample artwork while the full catalog is in development.'} />
    {categoryTitle && <p className="preview-note">Selected category: {categoryTitle}</p>}
    {category && visibleArtworks.length === 0
      ? <EmptyState title="No items in this category yet"><ButtonLink className="button-outline" to={paths.shop}>Browse all artwork</ButtonLink></EmptyState>
      : <ArtworkGrid artworks={visibleArtworks} />}
  </Container>
}

export function CollectionsPage() {
  const collections = useLoaderData<readonly Collection[]>()
  return <Container className="store-page">
    <Breadcrumb previous={{ to: paths.home, label: 'Home' }} current="Collections" />
    <PageHeader title="Collections" description="Browse sample groupings of artwork curated by theme." />
    <div className="collections-grid">{collections.map((collection) => <CollectionCard key={collection.id} collection={collection} />)}</div>
  </Container>
}

export function CollectionPage() {
  const result = useLoaderData<{ collection: Collection; artworks: readonly Artwork[] } | null>()
  if (!result) return <StoreNotFound />
  const { collection, artworks } = result
  return <Container className="store-page">
    <Breadcrumb previous={{ to: paths.collections, label: 'Collections' }} current={collection.title} />
    <PageHeader title={collection.title} description={collection.description} />
    {artworks.length > 0
      ? <ArtworkGrid artworks={artworks} />
      : <EmptyState title={collection.preview ? 'Collection preview' : 'Artwork to come'}>
        <p>{collection.preview ? 'This editorial preview does not contain published artwork.' : 'Artwork will be shared here as the collection develops.'}</p>
        <ButtonLink className="button-outline" to={paths.collections}>Browse collections</ButtonLink>
      </EmptyState>}
  </Container>
}

export function ArtworkPage() {
  const artwork = useLoaderData<Artwork | null>()
  if (!artwork) return <StoreNotFound />
  const { pricing, inventory } = artwork.variants[0]
  const archived = artwork.publication === 'archived'
  return <Container className="store-page">
    <Breadcrumb previous={{ to: archived ? paths.archive : paths.shop, label: archived ? 'Archive' : 'Shop' }} current={artwork.title} />
    <div className="artwork-detail">
      <ArtworkImage {...artwork.media} />
      <div><PageHeader title={artwork.title} description={artwork.description} />
        {inventory.status === 'sold' ? <p>Sold original</p> : pricing.kind === 'inquiry' ? <><p className="inquiry-price">Price upon request</p><ButtonLink to={paths.inquiries}>Artwork inquiries</ButtonLink></> : <><p>{formatMoney(pricing.amount)}</p><p className="preview-note">Purchasing is unavailable in this preview.</p></>}
        <p><Link to={paths.shop}>Browse sample artwork</Link></p>
      </div>
    </div>
  </Container>
}
