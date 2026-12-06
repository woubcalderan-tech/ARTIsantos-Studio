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
export interface StudioServices {
  catalog: CatalogService
  collections: CollectionService
  account: AccountService
  admin?: AdminService
}
