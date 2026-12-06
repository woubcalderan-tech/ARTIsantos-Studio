import { useLoaderData } from 'react-router-dom'
import { collectionPath, paths } from '../../app/router/paths'
import { ArtworkGrid, CategoryCard } from '../../components/storefront/gallery'
import { EditorialSection, HeroBanner, NewsletterSection, SectionHeading, type HeroSlide } from '../../components/storefront/editorial'
import { Container } from '../../components/ui/primitives'
import type { Artwork } from '../../domain/types/studio'
import { localArtworkMedia as image } from '../../lib/artwork-media'

const slides: readonly [HeroSlide, ...HeroSlide[]] = [
  { eyebrow: 'The curated series', title: 'A different perspective.', description: 'A rotating selection of exclusive artwork and featured collections.', media: image('hero'), to: collectionPath('material-studies') },
  { eyebrow: 'Featured collection', title: 'Where the tide slows.', description: 'An exploration of the shoreline and the textures it leaves behind.', media: image('shore'), to: collectionPath('coastal-essence') },
  { eyebrow: 'Studio collection', title: 'Studies in texture.', description: 'Layered surfaces, subtle contrasts and quiet forms.', media: image('folds'), to: collectionPath('material-studies') },
]
const categories = [
  { title: 'Resin Paintings', image: 'luminous' }, { title: 'Papier-Mâché Art', image: 'folds' },
  { title: 'Fine Art Prints', image: 'waters' }, { title: 'Limited Editions', image: 'gilded' },
]

export function Homepage() {
  const artworks = useLoaderData<readonly Artwork[]>()
  return <>
    <HeroBanner slides={slides} />
    <Container className="home-content">
      <section><SectionHeading>Shop by <em>Category</em></SectionHeading>
        <div className="category-grid">{categories.map((category) =>
          <CategoryCard key={category.title} title={category.title} media={image(category.image)} to={paths.shop + '?category=' + encodeURIComponent(category.title)} />
        )}</div>
      </section>
      <section><SectionHeading>New Arrivals</SectionHeading><ArtworkGrid artworks={artworks.slice(0, 4)} /></section>
      <EditorialSection banner eyebrow="Featured collection" title="Coastal Essence" description="A serene collection inspired by the textures, tones and natural rhythm of the coast." media={image('shore')} to={collectionPath('coastal-essence')} label="Explore the collection" />
      <EditorialSection title={<>The <em>Studio</em></>} description="Handmade art, created in San Diego. ARTIsantos Studio transforms materials and inspiration into exclusive pieces that tell a unique story." media={image('studio')} to={paths.about} label="Discover our story" />
    </Container>
    <NewsletterSection />
  </>
}
