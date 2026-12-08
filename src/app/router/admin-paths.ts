export const adminPaths = {
  admin: '/admin', adminDemo: '/admin-demo', catalog: '/admin/catalog', orders: '/admin/orders',
  customers: '/admin/customers', finance: '/admin/finance', settings: '/admin/settings',
  websiteStudio: '/admin/website-studio', studioHomepage: '/admin/website-studio/homepage',
  studioShop: '/admin/website-studio/shop', studioProduct: '/admin/website-studio/product',
  studioCollections: '/admin/website-studio/collections', studioCategory: '/admin/website-studio/category',
  studioGlobals: '/admin/website-studio/global-elements', studioMedia: '/admin/website-studio/media',
  login: '/login', fallback: '*',
} as const

export const demoAdminPath = (path: string) => adminPaths.adminDemo + path.slice(adminPaths.admin.length)
export const adminPath = (path: string) => import.meta.env.MODE === 'admin' ? path.slice(adminPaths.admin.length) || '/' : path
