import { Heart, Search, ShoppingBag, UserRound } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { paths } from '../../app/router/paths'
import { Container } from '../ui/primitives'
import { storefrontGlobals } from '../../data/fixtures/storefront-globals'
import type { StorefrontGlobalContent } from '../../domain/contracts/template-content'
import { BrandLogo } from './BrandLogo'

const utilities = [
  { label: 'Search', to: paths.search, icon: Search },
  { label: 'Favorites', to: paths.favorites, icon: Heart },
  { label: 'Customer account', to: paths.account, icon: UserRound },
  { label: 'Shopping bag', to: paths.cart, icon: ShoppingBag },
]

export function StorefrontAnnouncement({ text = storefrontGlobals.announcement }: { text?: string } = {}) {
  return <p className="store-announcement">{text}</p>
}

export function StorefrontHeader({ content = storefrontGlobals }: { content?: StorefrontGlobalContent } = {}) {
  return <header className="store-header">
    {content.announcementVisible && <StorefrontAnnouncement text={content.announcement} />}
    <div className="store-header-inner">
      <BrandLogo />
      <nav className="store-utilities" aria-label="Shopping utilities">
        {utilities.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} end className="icon-button" aria-label={label} title={label}><Icon size={19} strokeWidth={1.5} aria-hidden="true" /></NavLink>)}
      </nav>
    </div>
    <nav className="store-nav" aria-label="Main navigation">
      {content.navigation.map(({ id, label, to }) => <NavLink key={id} to={to} end={to === paths.home}>{label}</NavLink>)}
    </nav>
  </header>
}

export function StorefrontFooter({ content = storefrontGlobals.footer }: { content?: StorefrontGlobalContent['footer'] } = {}) {
  return <footer className="store-footer">
    <Container>
      <div className="footer-grid">
        <div className="footer-brand">
          <BrandLogo />
          <p>{content.description}</p>
        </div>
        {content.groups.map(({ id, title, links }) => <nav key={id} aria-label={title}>
          <h2>{title}</h2>{links.map(({ id, label, to }) => <Link key={id} to={to}>{label}</Link>)}
        </nav>)}
      </div>
      <div className="footer-bottom">
        <p>{content.copyright}</p>
        <p className="footer-location">{content.location}</p>
      </div>
    </Container>
  </footer>
}
