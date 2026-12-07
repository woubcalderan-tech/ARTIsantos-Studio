import { generatePath } from 'react-router-dom'
import { merchandiseCategories, type MerchandiseCategory } from '../../domain/catalog-categories.ts'

export const paths = {
  home: '/', shop: '/shop', search: '/search', collections: '/collections',
  collection: '/collections/:slug', artwork: '/artwork/:slug', archive: '/archive',
  about: '/about', journal: '/journal', contact: '/contact', inquiries: '/inquiries', faq: '/faq',
  cart: '/cart', checkout: '/checkout', confirmation: '/order-confirmation',
  login: '/login', register: '/register', account: '/account',
  customerOrders: '/account/orders', favorites: '/account/favorites',
  privacy: '/privacy', terms: '/terms', shipping: '/shipping-returns',
  admin: '/admin', adminDemo: '/admin-demo', catalog: '/admin/catalog', orders: '/admin/orders',
  customers: '/admin/customers', finance: '/admin/finance', settings: '/admin/settings',
  fallback: '*',
} as const

export const shopCategoryPath = (category: MerchandiseCategory) => paths.shop + '?category=' + encodeURIComponent(merchandiseCategories[category])
export const studioWorkshopPath = (workshop: string) => paths.about + '?workshop=' + encodeURIComponent(workshop)
export const commissionInquiryPath = paths.inquiries + '?subject=bespoke-commissions'

export const artworkPath = (slug: string) => generatePath(paths.artwork, { slug })
export const collectionPath = (slug: string) => generatePath(paths.collection, { slug })
export const demoAdminPath = (path: string) => paths.adminDemo + path.slice(paths.admin.length)
