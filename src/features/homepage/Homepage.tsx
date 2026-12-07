import { collectionPath, paths } from '../../app/router/paths'
import { EditorialCarousel, type EditorialSlide } from '../../components/storefront/EditorialCarousel'
import { featuredCollections } from '../../data/fixtures/featured-collections'
import { ArtworkImage } from '../../components/storefront/ArtworkImage'
import { ButtonLink } from '../../components/ui/primitives'
import { localArtworkMedia as image } from '../../lib/artwork-media'

import { CraftsmanshipSection } from './CraftsmanshipSection'
import { HomepageClosing } from './HomepageClosing'
import { HomepageCollections } from './HomepageCollections'

const featuredSlides: readonly EditorialSlide[] = featuredCollections.map((collection) => ({
  ...collection,
  eyebrow: 'FEATURED COLLECTION',
  label: 'VIEW THE COLLECTION',
  to: collectionPath(collection.slug),
}))

function HomepageHero() {
  return <section className="home-hero" aria-labelledby="home-hero-title">
    <picture>
      <source media="(max-width: 780px)" srcSet={import.meta.env.BASE_URL + image('hero-portrait').src} />
      <ArtworkImage {...image('hero')} width={1800} height={680} fetchPriority="high" />
    </picture>
    <div className="home-hero-copy">
      <p className="eyebrow">THE ART OF EXPRESSION</p>
      <h1 id="home-hero-title">The <em>extraordinary</em><br /> awaits.</h1>
      <p className="home-hero-description">Original art, papier-mâché, fine art prints and milk-painted furniture — made by hand in San Diego.</p>
      <div className="home-hero-actions">
        <ButtonLink className="home-hero-primary" to={paths.shop}>EXPLORE THE ART</ButtonLink>
        <ButtonLink className="button-outline home-hero-secondary" to={paths.collections}>VIEW COLLECTIONS</ButtonLink>
      </div>
    </div>
  </section>
}

export function Homepage() {
  return <>
    <HomepageHero />
    <HomepageCollections />
    <EditorialCarousel slides={featuredSlides} />
    <CraftsmanshipSection />
    <HomepageClosing />
  </>
}
