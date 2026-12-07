import type { MerchandiseCategory } from '../catalog-categories'

export type Money = Readonly<{ cents: number; currency: 'USD' }>
export type ArtworkKind = 'original' | 'print' | 'limited-edition'
export type Availability = 'available' | 'sold' | 'out-of-stock'
export type Publication = 'draft' | 'published' | 'archived'
export type Pricing = { kind: 'fixed'; amount: Money } | { kind: 'inquiry' }

export interface ArtworkMedia {
  src: string
  alt: string
}

export interface Inventory {
  availableUnits: number
  status: Availability
}

export interface ArtworkVariant {
  id: string
  sku: string
  kind: ArtworkKind
  pricing: Pricing
  inventory: Inventory
}

export interface Artwork {
  id: string
  slug: string
  title: string
  description: string
  publication: Publication
  category?: MerchandiseCategory
  media: ArtworkMedia
  variants: readonly [ArtworkVariant, ...ArtworkVariant[]]
}

export interface Collection {
  id: string
  slug: string
  title: string
  description: string
  media: ArtworkMedia
  preview?: boolean
  artworkIds: readonly string[]
}

export interface Customer { id: string; displayName: string }
export type StaffRole = 'administrator' | 'editor' | 'fulfillment'
export interface Favorite { customerId: string; artworkId: string }
export interface Cart { id: string; lines: readonly { variantId: string; quantity: number }[] }
export type OrderStatus = 'Processing' | 'Shipped' | 'Delivered'
export interface Order { id: string; customerId: string; customerName: string; total: Money; status: OrderStatus; date: string }
export interface Payment { orderId: string; amount: Money; status: 'pending' | 'paid' | 'failed' | 'refunded' }
export interface Shipment { orderId: string; status: 'unfulfilled' | 'processing' | 'shipped' | 'delivered'; trackingCode?: string }
export interface Inquiry { id: string; artworkId?: string; status: 'open' | 'closed' }
export interface AdminActivity { id: string; label: string; detail: string; date: string }

export interface DashboardSnapshot {
  metrics: { sales: Money; orders: number; availableArtwork: number; pendingFulfillment: number }
  sales: readonly number[]
  orderDistribution: readonly { label: OrderStatus; count: number }[]
  inventory: readonly { label: string; count: number; capacity: number }[]
  orders: readonly Order[]
  alerts: readonly { label: string; detail: string }[]
  activity: readonly AdminActivity[]
}
