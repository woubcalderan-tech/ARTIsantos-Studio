import { createBrowserRouter, type RouteObject } from 'react-router-dom'
import { AdminDemoLayout, AdminLayout, AdminError, AdminNotFound } from '../layouts/AdminLayout'
import { StorefrontLayout } from '../layouts/StorefrontLayout'
import { demoSession } from '../providers/demo-session'
import { demoAdminPath, paths } from './paths'
import { LoadingState } from '../../components/ui/primitives'
import type { StudioServices } from '../../domain/contracts/services'
import { Homepage } from '../../features/homepage/Homepage'
import { ArtworkPage, CatalogPage, CollectionPage, CollectionsPage } from '../../features/catalog/CatalogPages'
import { CustomerAccess, PlaceholderPage, StoreError, StoreNotFound } from '../../features/support/SupportPages'
import { AdminDashboard, DepartmentPage } from '../../features/admin/AdminPages'
import { departments } from '../../features/admin/departments'

const placeholders = [
  [paths.search, 'Search', 'Artwork search is planned for the catalog milestone.'],
  [paths.about, 'The Studio', 'The studio story and creative process will be shared here.'],
  [paths.contact, 'Contact', 'Studio contact information will be shared here once it is approved.'],
  [paths.inquiries, 'Artwork inquiries', 'A private inquiry form for selected artwork is planned.'],
  [paths.faq, 'Frequently asked questions', 'Customer care information will be available here.'],
  [paths.cart, 'Shopping bag', 'The shopping bag is reserved for the commerce milestone.'],
  [paths.checkout, 'Checkout', 'Checkout is unavailable in this preview.'],
  [paths.confirmation, 'Order confirmation', 'This page will display confirmed orders once commerce is enabled.'],
  [paths.login, 'Sign in', 'Customer sign-in is unavailable in this preview.'],
  [paths.register, 'Create an account', 'Customer registration is unavailable in this preview.'],
  [paths.privacy, 'Privacy', 'Studio privacy information will be added before launch.'],
  [paths.terms, 'Terms', 'Approved terms will be added before launch.'],
  [paths.shipping, 'Shipping & returns', 'Approved shipping and return policies will be added here.'],
] as const

const customers = [[paths.account, 'My account'], [paths.customerOrders, 'My orders'], [paths.favorites, 'Favorites']] as const

const previewRoutes: RouteObject[] = import.meta.env.MODE === 'pages' ? [{
  path: paths.adminDemo, element: <AdminDemoLayout />, HydrateFallback: LoadingState,
  children: [
    { index: true, element: <AdminDashboard readOnly />, loader: async () => (await import('../../data/fixtures/admin')).dashboard },
    ...departments.map(({ path, label, description }) => ({
      path: demoAdminPath(path), element: <DepartmentPage title={label} description={description} readOnly />,
    })),
    { path: paths.fallback, element: <AdminNotFound readOnly /> },
  ],
}] : []

export function createStudioRouter(services: StudioServices) {
  return createBrowserRouter([
    {
      path: paths.home, element: <StorefrontLayout />, HydrateFallback: LoadingState,
      children: [
        { errorElement: <StoreError />, children: [
          { index: true, element: <Homepage />, loader: () => services.catalog.list() },
          { path: paths.shop, element: <CatalogPage />, loader: () => services.catalog.list() },
          { path: paths.archive, element: <CatalogPage archive />, loader: () => services.catalog.archive() },
          { path: paths.collections, element: <CollectionsPage />, loader: () => services.collections.list() },
          { path: paths.artwork, element: <ArtworkPage />, loader: async ({ params }) => (await services.catalog.findBySlug(params.slug ?? '')) ?? null },
          { path: paths.collection, element: <CollectionPage />, loader: async ({ params }) => {
            const collection = await services.collections.findBySlug(params.slug ?? '')
            if (!collection) return null
            const artworks = await services.catalog.list()
            return { collection, artworks: collection.artworkIds.flatMap((id) => artworks.filter((artwork) => artwork.id === id)) }
          } },
          ...placeholders.map(([path, title, description]) => ({ path, element: <PlaceholderPage title={title} description={description} /> })),
          ...customers.map(([path, title]) => ({
            path, loader: () => services.account.currentCustomer(), element: <CustomerAccess title={title} />,
          })),
          { path: paths.fallback, element: <StoreNotFound /> },
        ] },
      ],
    },
    {
      path: paths.admin, element: <AdminLayout />, errorElement: <AdminError />, HydrateFallback: LoadingState,
      loader: () => ({ active: demoSession.active(), available: demoSession.available() }),
      children: [
        { errorElement: <AdminError />, children: [
          { index: true, element: <AdminDashboard />, loader: async () => demoSession.active() && services.admin ? services.admin.dashboard() : null },
          ...departments.map(({ path, label, description }) => ({ path, element: <DepartmentPage title={label} description={description} /> })),
          { path: paths.fallback, element: <AdminNotFound /> },
        ] },
      ],
    },
    ...previewRoutes,
  ], { basename: import.meta.env.BASE_URL })
}
