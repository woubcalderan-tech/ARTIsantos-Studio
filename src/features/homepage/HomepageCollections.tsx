import { commissionInquiryPath, shopCategoryPath } from '../../app/router/paths'
import { CategoryCard } from '../../components/storefront/gallery'
import { Container } from '../../components/ui/primitives'
import { merchandiseCategories } from '../../domain/catalog-categories'
import { localArtworkMedia as image } from '../../lib/artwork-media'

const cards = [
  {
    title: merchandiseCategories.prints, image: 'categories/paper', to: shopCategoryPath('prints'),
    description: 'Archival prints of our originals, made so the texture of each piece carries onto paper.',
    label: 'SHOP PRINTS',
  },
  {
    title: merchandiseCategories.papierMache, image: 'categories/papier', to: shopCategoryPath('papierMache'),
    description: 'Sculptural forms shaped by hand from paper and natural pigments.',
    label: 'SHOP PAPIER-MÂCHÉ',
  },
  {
    title: merchandiseCategories.originals, image: 'hero', to: shopCategoryPath('originals'),
    description: 'One-of-a-kind resin paintings. Once a piece is sold, it moves to our gallery archive.',
    label: 'SHOP ORIGINALS',
  },
  {
    title: merchandiseCategories.furniture, image: 'categories/wood', to: shopCategoryPath('furniture'),
    description: 'Pieces given a second life with hand-applied milk paint that lets the wood grain breathe.',
    label: 'SHOP FURNITURE',
  },
  {
    title: merchandiseCategories.milkPaint, image: 'categories/paint', to: shopCategoryPath('milkPaint'),
    description: 'The same natural milk paints we use in the studio, ready for your own projects.',
    label: 'SHOP MILK PAINT',
  },
  {
    title: 'Bespoke Commissions', image: 'folds', to: commissionInquiryPath,
    description: 'Custom-made artwork created in close collaboration for your space, palette, or story.',
    label: 'INQUIRE NOW',
  },
]

export function HomepageCollections() {
  return <section className="home-collections" aria-labelledby="home-collections-title">
    <Container>
      <header className="home-collections-heading">
        <p className="eyebrow">THE COLLECTIONS</p>
        <h2 id="home-collections-title">Six ways to bring <em>art</em> home</h2>
      </header>
      <div className="category-grid">
        {cards.map(({ title, description, image: texture, label, to }, index) =>
          <CategoryCard key={title} number={String(index + 1).padStart(2, '0')}
            title={title} description={description} media={image(texture)} label={label} to={to} />,
        )}
      </div>
    </Container>
  </section>
}
