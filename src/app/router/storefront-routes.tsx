import type { RouteObject } from 'react-router-dom'
import { StorefrontLayout } from '../layouts/StorefrontLayout'
import { paths } from './paths'
import { LoadingState } from '../../components/ui/primitives'
import { services } from '../../data/adapters/fixtures'
import { HomepageRoute } from '../../features/homepage/Homepage'
import { ArtworkPage, CatalogPage, CollectionPage, CollectionsPage } from '../../features/catalog/CatalogPages'
import { CustomerAccess, InquiryPage, PlaceholderPage, StoreError, StoreNotFound, StudioPage } from '../../features/support/SupportPages'

const placeholders = [
  [paths.search, 'Search', 'Artwork search is planned for the catalog milestone.'],
  [paths.journal, 'Journal', 'Studio stories will be shared here.'],
  [paths.contact, 'Contact', 'Studio contact information will be shared here once it is approved.'],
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

export function storefrontRoutes(demoHref?: string): RouteObject[] {
  return [
    {
      path: paths.home, element: <StorefrontLayout demoHref={demoHref} />, HydrateFallback: LoadingState,
      children: [
        { errorElement: <StoreError />, children: [
          { index: true, element: <HomepageRoute /> },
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
          { path: paths.inquiries, element: <InquiryPage /> },
          { path: paths.about, element: <StudioPage /> },
          ...placeholders.map(([path, title, description]) => ({ path, element: <PlaceholderPage title={title} description={description} /> })),
          ...customers.map(([path, title]) => ({
            path, loader: () => services.account.currentCustomer(), element: <CustomerAccess title={title} />,
          })),
          { path: paths.fallback, element: <StoreNotFound /> },
        ] },
      ],
    },
  ]
}
