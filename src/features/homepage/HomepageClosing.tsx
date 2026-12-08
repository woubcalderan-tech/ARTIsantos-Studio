import { Activity, ArrowRight, Package, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../../components/ui/primitives'
import type { homepageContent } from '../../data/fixtures/homepage'

const benefitIcons = { packing: Package, checkout: Shield, care: Activity }

export function StudioIntroduction({ content }: { content: typeof homepageContent.studio }) {
  return <section className="studio-intro" aria-labelledby="studio-intro-title">
    <Container>
      <p className="eyebrow">{content.eyebrow}</p>
      <h2 id="studio-intro-title">{content.leading} <strong>{content.emphasis}</strong> {content.middle}<br /> {content.ending}</h2>
      <p className="studio-intro-description">{content.description}</p>
      <Link className="editorial-link studio-story-link" to={content.to}>
        {content.label} <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </Container>
  </section>
}

export function CustomerBenefits({ content }: { content: typeof homepageContent.benefits }) {
  return <section className="customer-benefits" aria-labelledby="customer-benefits-title">
    <Container>
      <h2 className="customer-benefits-title" id="customer-benefits-title">{content.heading}</h2>
      <ul className="benefits-list" role="list">
        {content.items.map(({ id, title, description }) => {
          const Icon = benefitIcons[id]
          return <li key={id}>
            <span className="benefit-icon"><Icon size={19} strokeWidth={1.6} aria-hidden="true" /></span>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        })}
      </ul>
    </Container>
  </section>
}
