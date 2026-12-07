import { Heart, Search, ShoppingBag, UserRound } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { paths } from '../../app/router/paths'
import { Container } from '../ui/primitives'
import { BrandLogo } from './BrandLogo'

const primary = [
  ['Home', paths.home], ['Shop', paths.shop], ['Collections', paths.collections],
  ['The Studio', paths.about], ['Journal', paths.journal], ['Contact', paths.contact],
] as const

const utilities = [
  { label: 'Search', to: paths.search, icon: Search },
  { label: 'Favorites', to: paths.favorites, icon: Heart },
  { label: 'Customer account', to: paths.account, icon: UserRound },
  { label: 'Shopping bag', to: paths.cart, icon: ShoppingBag },
]

const footer = [
  { title: 'Shop', links: ['Fine art prints', 'Papier-mâché art', 'Original art', 'Restored furniture', 'Milk paint products']
    .map((label) => [label, paths.shop + '?category=' + encodeURIComponent(label)] as const) },
  { title: 'About', links: [['The Studio', paths.about], ['Our process', paths.about], ['Journal', paths.journal], ['Archive', paths.archive], ['Contact', paths.contact]] },
  { title: 'Customer Care', links: [['Shipping', paths.shipping], ['Returns', paths.shipping], ['Artwork care', paths.faq], ['FAQ', paths.faq]] },
] as const

export function StorefrontHeader() {
  return <header className="store-header">
    <p className="store-announcement">HANDMADE ARTWORK FROM OUR SAN DIEGO STUDIO</p>
    <div className="store-header-inner">
      <BrandLogo />
      <nav className="store-utilities" aria-label="Shopping utilities">
        {utilities.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} end className="icon-button" aria-label={label} title={label}><Icon size={19} strokeWidth={1.5} aria-hidden="true" /></NavLink>)}
      </nav>
    </div>
    <nav className="store-nav" aria-label="Main navigation">
      {primary.map(([label, to]) => <NavLink key={to} to={to} end={to === paths.home}>{label}</NavLink>)}
    </nav>
  </header>
}

export function StorefrontFooter() {
  return <footer className="store-footer">
    <Container>
      <div className="footer-grid">
        <div className="footer-brand">
          <BrandLogo />
          <p>Original art, papier-mâché, fine art prints, restored furniture and milk paint. San Diego, California.</p>
        </div>
        {footer.map(({ title, links }) => <nav key={title} aria-label={title}>
          <h2>{title}</h2>{links.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}
        </nav>)}
      </div>
      <div className="footer-bottom">
        <p>© 2026 ARTIsantos Studio · Made slowly, meant to last.</p>
        <p className="footer-location">SAN DIEGO • CALIFORNIA</p>
      </div>
    </Container>
  </footer>
}
