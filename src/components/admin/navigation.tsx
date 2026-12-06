import { useState } from 'react'
import { Bell, ChevronDown, CircleHelp, LayoutGrid, Layers3, Plus, Search, UserRound, ArrowUpRight } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { demoAdminPath, paths } from '../../app/router/paths'
import { departments } from '../../features/admin/departments'
import { Dialog, IconButton, Input } from '../ui/primitives'

const shortcuts = [
  ['Add artwork', paths.catalog, Plus], ['Create collection', paths.catalog, Layers3],
  ['View orders', paths.orders, ArrowUpRight], ['View reports', paths.finance, ArrowUpRight],
] as const

export function AdminSidebar({ endSession }: { endSession?: () => void }) {
  const readOnly = !endSession
  const pathFor = readOnly ? demoAdminPath : (path: string) => path
  return <aside className="admin-sidebar">
    <NavLink className="admin-brand" to={pathFor(paths.admin)}><Layers3 size={27} aria-hidden="true" /><span>Admin Central</span></NavLink>
    <nav className="admin-nav" aria-label="Admin navigation">
      <NavLink to={pathFor(paths.admin)} end><LayoutGrid size={18} aria-hidden="true" />Dashboard</NavLink>
      {departments.map(({ path, label, icon: Icon }) => <NavLink key={path} to={pathFor(path)}><Icon size={18} aria-hidden="true" />{label}</NavLink>)}
    </nav>
    <nav className="admin-quick" aria-label="Quick actions">
      <h2>{readOnly ? 'Quick links' : 'Quick actions'}</h2>{(readOnly ? shortcuts.slice(2) : shortcuts).map(([label, to, Icon]) =>
        <NavLink key={label} to={pathFor(to)}><Icon size={17} aria-hidden="true" />{label}</NavLink>,
      )}
    </nav>
    <div className="admin-identity">
      <span className="identity-icon"><UserRound size={18} aria-hidden="true" /></span>
      {endSession
        ? <div><strong>Studio staff preview</strong><button type="button" onClick={endSession}>End demo session</button></div>
        : <div><strong>Public demo</strong><br /><Link to={paths.home}>Return to storefront</Link></div>}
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
