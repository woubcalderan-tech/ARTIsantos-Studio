import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { artworkPath, collectionPath } from '../../app/router/paths'
import type { Artwork, ArtworkMedia, Collection } from '../../domain/types/studio'
import { ButtonLink } from '../ui/primitives'
import { formatMoney } from '../../lib/format'
import { ArtworkImage } from './ArtworkImage'

export function ArtworkCard({ artwork }: { artwork: Artwork }) {
  const { pricing, inventory } = artwork.variants[0]
  const label = inventory.status === 'sold' ? 'Sold' : pricing.kind === 'inquiry' ? 'Price upon request' : formatMoney(pricing.amount)
  return <article className="artwork-card">
    <Link to={artworkPath(artwork.slug)} className="artwork-link">
      <ArtworkImage {...artwork.media} loading="lazy" /><h3>{artwork.title}</h3>
    </Link>
    <button type="button" className="icon-button favorite-placeholder" disabled aria-label={'Favorites unavailable for ' + artwork.title} title="Favorites are unavailable in this preview"><Heart size={18} aria-hidden="true" /></button>
    <p className={pricing.kind === 'inquiry' ? 'inquiry-price' : ''}>{label}</p>
  </article>
}

export function ArtworkGrid({ artworks }: { artworks: readonly Artwork[] }) {
  return <div className="artwork-grid">{artworks.map((artwork) => <ArtworkCard key={artwork.id} artwork={artwork} />)}</div>
}

export function CategoryCard({ number, title, description, media, label, to, focalPoint }: {
  number: string; title: string; description: string; media: ArtworkMedia; label: string; to: string; focalPoint?: string
}) {
  return <article className="category-card">
    <ArtworkImage {...media} loading="lazy" decoding="async" style={{ objectPosition: focalPoint }} />
    <div className="category-card-copy">
      <span className="category-card-number" aria-hidden="true">{number}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <ButtonLink className="category-cta" to={to}>{label}</ButtonLink>
    </div>
  </article>
}

export function CollectionCard({ collection }: { collection: Collection }) {
  return <article className="collection-card">
    <Link to={collectionPath(collection.slug)}><ArtworkImage {...collection.media} /><h3>{collection.title}</h3></Link>
    <p>{collection.description}</p>
  </article>
}
