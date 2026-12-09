import type { Artwork, Collection, Customer, DashboardSnapshot } from '../types/studio'

export interface CatalogService {
  list(): Promise<readonly Artwork[]>
  archive(): Promise<readonly Artwork[]>
  findBySlug(slug: string): Promise<Artwork | undefined>
}
export interface CollectionService {
  list(): Promise<readonly Collection[]>
  findBySlug(slug: string): Promise<Collection | undefined>
}
export interface AccountService {
  currentCustomer(): Promise<Customer | null>
}
export interface AdminService {
  dashboard(): Promise<DashboardSnapshot>
}

export const staffPermissions = [
  'admin.access', 'website.manage', 'media.manage', 'content.publish', 'catalog.manage',
  'orders.manage', 'finance.read', 'tax.read', 'staff.manage',
] as const

export type StaffPermission = typeof staffPermissions[number]

export interface StaffAccess {
  role: 'owner' | 'developer_admin'
  permissions: readonly StaffPermission[]
}

export type StaffAuthorization =
  | { status: 'signed-out' | 'denied' | 'unavailable' }
  | { status: 'authorized'; access: StaffAccess }

export interface StaffAuthorizationService {
  current(signal: AbortSignal): Promise<StaffAuthorization>
}

export function hasStaffPermission(access: StaffAccess, permission: StaffPermission) {
  return access.permissions.includes(permission)
}
export interface StudioServices {
  catalog: CatalogService
  collections: CollectionService
  account: AccountService
  admin?: AdminService
}
