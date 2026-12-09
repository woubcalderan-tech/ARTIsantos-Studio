import { useState } from 'react'
import { Bell, ChevronDown, CircleHelp, LayoutGrid, Layers3, Plus, Search, UserRound, ArrowUpRight } from 'lucide-react'
import { Link, NavLink, useMatch } from 'react-router-dom'
import { adminPath, demoAdminPath, adminPaths } from '../../app/router/admin-paths'
import { departments } from '../../features/admin/departments'
import { studioPages, WebsiteStudioIcon } from '../../features/website-studio/navigation'
import { Dialog, IconButton, Input } from '../ui/primitives'

const shortcuts = [
  ['Add artwork', adminPaths.catalog, Plus], ['Create collection', adminPaths.catalog, Layers3],
  ['View orders', adminPaths.orders, ArrowUpRight], ['View reports', adminPaths.finance, ArrowUpRight],
] as const

export function AdminSidebar({ endSession, hidden, staff = false }: { endSession?: () => void; hidden?: boolean; staff?: boolean }) {
  const studioMatch = useMatch(adminPath(adminPaths.websiteStudio) + '/*')
  const [expanded, setExpanded] = useState<boolean | null>(null)
  const studioOpen = expanded ?? Boolean(studioMatch)
  const readOnly = !endSession
  const pathFor = readOnly ? demoAdminPath : adminPath
  return <aside className="admin-sidebar" hidden={hidden}>
    <NavLink className="admin-brand" to={pathFor(adminPaths.admin)}><Layers3 size={27} aria-hidden="true" /><span>Admin Central</span></NavLink>
    <nav className="admin-nav" aria-label="Admin navigation">
      <NavLink to={pathFor(adminPaths.admin)} end><LayoutGrid size={18} aria-hidden="true" />Dashboard</NavLink>
      {!staff && departments.map(({ path, label, icon: Icon }) => <NavLink key={path} to={pathFor(path)}><Icon size={18} aria-hidden="true" />{label}</NavLink>)}
      {import.meta.env.DEV && !readOnly && !staff && <div className="admin-studio-nav">
        <button type="button" aria-expanded={studioOpen} aria-controls="admin-studio-pages" onClick={() => setExpanded(!studioOpen)}>
          <WebsiteStudioIcon size={18} aria-hidden="true" /> Website Studio <ChevronDown size={14} aria-hidden="true" />
        </button>
        <div id="admin-studio-pages" hidden={!studioOpen}>
          {studioPages.map(({ path, label, icon: Icon }) => <NavLink key={path} to={adminPath(path)} end><Icon size={15} aria-hidden="true" />{label}</NavLink>)}
        </div>
      </div>}
    </nav>
    {!staff && <nav className="admin-quick" aria-label="Quick actions">
      <h2>{readOnly ? 'Quick links' : 'Quick actions'}</h2>{(readOnly ? shortcuts.slice(2) : shortcuts).map(([label, to, Icon]) =>
        <NavLink key={label} to={pathFor(to)}><Icon size={17} aria-hidden="true" />{label}</NavLink>,
      )}
    </nav>}
    <div className="admin-identity">
      <span className="identity-icon"><UserRound size={18} aria-hidden="true" /></span>
      {endSession
        ? <div><strong>{staff ? 'Authorized staff' : 'Studio staff preview'}</strong><button type="button" onClick={endSession}>{staff ? 'Sign out' : 'End demo session'}</button></div>
        : <div><strong>Public demo</strong><br /><Link to={"/"}>Return to storefront</Link></div>}
    </div>
  </aside>
}

export function AdminTopbar({ readOnly = false }: { readOnly?: boolean }) {
  const [panel, setPanel] = useState<'Notifications' | 'Help' | 'Demo profile' | null>(null)
  return <header className="admin-topbar">
    <div className="admin-search"><Search size={18} aria-hidden="true" /><Input disabled aria-label="Admin search unavailable in this preview" placeholder="Search workspace (unavailable in preview)" /></div>
    <div className="admin-utilities">
      <IconButton aria-label="Notifications" onClick={() => setPanel('Notifications')}><Bell size={20} /></IconButton>
      <IconButton aria-label="Help" onClick={() => setPanel('Help')}><CircleHelp size={20} /></IconButton>
      <button type="button" className="admin-profile" onClick={() => setPanel('Demo profile')}>
        <span className="profile-avatar" aria-hidden="true">SD</span><span><strong>Studio Demo</strong><small>{readOnly ? 'Read-only preview' : 'Development session'}</small></span><ChevronDown size={15} aria-hidden="true" />
      </button>
    </div>
    <Dialog title={panel ?? 'Admin Central'} open={panel !== null} onClose={() => setPanel(null)}>
      <p>{panel === 'Demo profile'
        ? (readOnly ? 'This public demonstration displays fictional records.' : 'This local session uses fictional records and grants access to the interface preview.')
        : 'This utility is reserved for a later Admin Central milestone.'}</p>
    </Dialog>
  </header>
}
