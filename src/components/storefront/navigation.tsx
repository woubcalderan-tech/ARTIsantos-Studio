import { Heart, Search, ShoppingBag, UserRound } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { paths } from '../../app/router/paths'
import { Container } from '../ui/primitives'

const primary = [
  ['Home', paths.home], ['Shop', paths.shop], ['Collections', paths.collections],
  ['The Studio', paths.about], ['Contact', paths.contact],
] as const

const utilities = [
  { label: 'Search', to: paths.search, icon: Search },
  { label: 'Favorites', to: paths.favorites, icon: Heart },
  { label: 'Customer account', to: paths.account, icon: UserRound },
  { label: 'Shopping bag', to: paths.cart, icon: ShoppingBag },
]

const footer = [
  { title: 'Shop', links: [['All artwork', paths.shop], ['Collections', paths.collections], ['Sold artwork archive', paths.archive]] },
  { title: 'About', links: [['The Studio', paths.about], ['Contact', paths.contact], ['Inquiries', paths.inquiries]] },
  { title: 'Customer Care', links: [['FAQ', paths.faq], ['Shipping & returns', paths.shipping], ['Customer account', paths.account]] },
  { title: 'Legal', links: [['Privacy', paths.privacy], ['Terms', paths.terms]] },
] as const

export function StorefrontHeader() {
  return <header className="store-header">
    <Container className="store-header-inner">
      <Link className="wordmark" to={paths.home}>ARTIsantos Studio</Link>
      <nav className="store-nav" aria-label="Main navigation">
        {primary.map(([label, to]) => <NavLink key={to} to={to} end={to === paths.home}>{label}</NavLink>)}
      </nav>
      <nav className="store-utilities" aria-label="Shopping utilities">
        {utilities.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} className="icon-button" aria-label={label} title={label}><Icon size={19} aria-hidden="true" /></NavLink>)}
      </nav>
    </Container>
  </header>
}

export function StorefrontFooter() {
  return <footer className="store-footer">
    <Container className="footer-grid">
      <div><Link className="wordmark" to={paths.home}>ARTIsantos Studio</Link><p>San Diego, California</p></div>
      {footer.map(({ title, links }) => <nav key={title} aria-label={title}>
        <h2>{title}</h2>{links.map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}
      </nav>)}
    </Container>
  </footer>
}
