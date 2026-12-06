import { BarChart3, Boxes, PackageCheck, Settings, UsersRound } from 'lucide-react'
import { paths } from '../../app/router/paths'

export const departments = [
  { path: paths.catalog, label: 'Catalog', icon: Boxes, description: 'Artwork, collections, pricing and publication tools are planned for this workspace.' },
  { path: paths.orders, label: 'Orders', icon: PackageCheck, description: 'Order, payment and fulfillment tools are planned for this workspace.' },
  { path: paths.customers, label: 'Customers', icon: UsersRound, description: 'Customer records and inquiry tools are planned for this workspace.' },
  { path: paths.finance, label: 'Finance', icon: BarChart3, description: 'Sales reports, tax records and exports are planned for this workspace.' },
  { path: paths.settings, label: 'Settings', icon: Settings, description: 'Studio settings, staff access and operational preferences are planned for this workspace.' },
] as const
