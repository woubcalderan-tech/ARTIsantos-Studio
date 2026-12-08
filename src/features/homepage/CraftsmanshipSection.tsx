import { WorkshopImageCarousel } from '../../components/storefront/WorkshopImageCarousel'
import { ButtonLink, Container } from '../../components/ui/primitives'
import type { homepageContent } from '../../data/fixtures/homepage'

function WorkshopCard({ workshop }: { workshop: typeof homepageContent.craftsmanship.workshops[number] }) {
  return <article className="workshop-card" aria-labelledby={'workshop-' + workshop.id}>
    <WorkshopImageCarousel title={workshop.title} images={workshop.images} />
    <div className="workshop-copy">
      <h3 id={'workshop-' + workshop.id}>{workshop.title}</h3>
      <p>{workshop.description}</p>
      <ButtonLink className="workshop-cta" to={workshop.to}>{workshop.label}</ButtonLink>
    </div>
  </article>
}

export function CraftsmanshipSection({ content }: { content: typeof homepageContent.craftsmanship }) {
  return <section className="craftsmanship" aria-labelledby="craftsmanship-title">
    <Container>
      <header className="craftsmanship-heading">
        <h2 id="craftsmanship-title">{content.heading}</h2>
        <p>{content.description}</p>
      </header>
      <div className="workshop-grid">
        {content.workshops.map((workshop) => <WorkshopCard key={workshop.id} workshop={workshop} />)}
      </div>
    </Container>
  </section>
}
