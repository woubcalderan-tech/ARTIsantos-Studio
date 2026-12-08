import { CategoryCard } from '../../components/storefront/gallery'
import { Container } from '../../components/ui/primitives'
import type { homepageContent } from '../../data/fixtures/homepage'
import { localArtworkMedia as image } from '../../lib/artwork-media'

export function HomepageCollections({ content }: { content: typeof homepageContent.collections }) {
  return <section className="home-collections" aria-labelledby="home-collections-title">
    <Container>
      <header className="home-collections-heading">
        <p className="eyebrow">{content.eyebrow}</p>
        <h2 id="home-collections-title">{content.heading + ' '}<em>{content.emphasis}</em>{' ' + content.ending}</h2>
      </header>
      <div className="category-grid">
        {content.cards.map(({ id, title, description, image: texture, label, to, override }, index) =>
          <CategoryCard key={id} number={String(index + 1).padStart(2, '0')}
            title={title} description={description} media={override ? { src: override.src, alt: override.alt } : image(texture)} focalPoint={override?.focalPoint || undefined} label={label} to={to} />,
        )}
      </div>
    </Container>
  </section>
}
