import { Activity, ArrowRight, Package, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '../../app/router/paths'
import { NewsletterSection } from '../../components/storefront/editorial'
import { Container } from '../../components/ui/primitives'

const benefits = [
  {
    icon: Package,
    title: 'Packed with care',
    description: 'Each artwork is wrapped and boxed by hand in our studio before it ships to you within the US.',
  },
  {
    icon: Shield,
    title: 'Secure checkout',
    description: 'Pay by card as a guest or with an account, and follow your order from the studio to your door.',
  },
  {
    icon: Activity,
    title: 'Made to last',
    description: 'Every piece comes with care guidance so its surface and colour stay true for years.',
  },
]

export function HomepageClosing() {
  return <div className="home-closing">
    <section className="studio-intro" aria-labelledby="studio-intro-title">
      <Container>
        <p className="eyebrow">THE STUDIO</p>
        <h2 id="studio-intro-title">Bridging <strong>raw craft</strong> and quiet<br /> luxury</h2>
        <p className="studio-intro-description">ARTIsantos Studio is an independent art studio in San Diego, devoted to handcrafted artwork that blends texture, material and emotion into timeless pieces — each one a deliberate pause from mass production.</p>
        <Link className="editorial-link studio-story-link" to={paths.about}>
          Discover our story <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </Container>
    </section>

    <section className="customer-benefits" aria-labelledby="customer-benefits-title">
      <Container>
        <h2 className="customer-benefits-title" id="customer-benefits-title">Customer benefits</h2>
        <ul className="benefits-list" role="list">
          {benefits.map(({ icon: Icon, title, description }) => <li key={title}>
            <span className="benefit-icon"><Icon size={19} strokeWidth={1.6} aria-hidden="true" /></span>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>)}
        </ul>
      </Container>
    </section>

    <NewsletterSection />
  </div>
}
