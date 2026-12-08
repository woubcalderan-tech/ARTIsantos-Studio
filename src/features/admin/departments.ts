import { BarChart3, Boxes, PackageCheck, Settings, UsersRound } from 'lucide-react'
import { adminPaths } from '../../app/router/admin-paths'

export const departments = [
  { path: adminPaths.catalog, label: 'Catalog', icon: Boxes, description: 'Artwork, collections, pricing and publication tools are planned for this workspace.' },
  { path: adminPaths.orders, label: 'Orders', icon: PackageCheck, description: 'Order, payment and fulfillment tools are planned for this workspace.' },
  { path: adminPaths.customers, label: 'Customers', icon: UsersRound, description: 'Customer records and inquiry tools are planned for this workspace.' },
  { path: adminPaths.finance, label: 'Finance', icon: BarChart3, description: 'Sales reports, tax records and exports are planned for this workspace.' },
  { path: adminPaths.settings, label: 'Settings', icon: Settings, description: 'Studio settings, staff access and operational preferences are planned for this workspace.' },
] as const
