import { studioWorkshopPath } from '../../app/router/paths'
import { WorkshopImageCarousel } from '../../components/storefront/WorkshopImageCarousel'
import { ButtonLink, Container } from '../../components/ui/primitives'
import { workshops } from '../../data/fixtures/workshops'

function WorkshopCard({ workshop }: { workshop: typeof workshops[number] }) {
  return <article className="workshop-card" aria-labelledby={'workshop-' + workshop.id}>
    <WorkshopImageCarousel title={workshop.title} images={workshop.images} />
    <div className="workshop-copy">
      <h3 id={'workshop-' + workshop.id}>{workshop.title}</h3>
      <p>{workshop.description}</p>
      <ButtonLink className="workshop-cta" to={studioWorkshopPath(workshop.id)}>{workshop.label}</ButtonLink>
    </div>
  </article>
}

export function CraftsmanshipSection() {
  return <section className="craftsmanship" aria-labelledby="craftsmanship-title">
    <Container>
      <header className="craftsmanship-heading">
        <h2 id="craftsmanship-title">The hands behind the work</h2>
        <p>Every piece begins and ends in our studio. Traditional, patient techniques meet modern minimalist forms — three disciplines, one slow-made standard.</p>
      </header>
      <div className="workshop-grid">
        {workshops.map((workshop) => <WorkshopCard key={workshop.id} workshop={workshop} />)}
      </div>
    </Container>
  </section>
}
