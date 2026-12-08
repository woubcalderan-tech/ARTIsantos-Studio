import { Boxes, Globe, House, Image, LayoutTemplate, PanelsTopLeft, Shapes, Store } from 'lucide-react'
import { adminPaths } from '../../app/router/admin-paths'

export const studioPages = [
  { path: adminPaths.studioHomepage, label: 'Homepage', icon: House },
  { path: adminPaths.studioShop, label: 'Shop Page', icon: Store },
  { path: adminPaths.studioProduct, label: 'Product Template', icon: LayoutTemplate },
  { path: adminPaths.studioCollections, label: 'Collections', icon: Boxes },
  { path: adminPaths.studioCategory, label: 'Category Template', icon: Shapes },
  { path: adminPaths.studioGlobals, label: 'Global Elements', icon: PanelsTopLeft },
  { path: adminPaths.studioMedia, label: 'Media Library', icon: Image },
] as const

export const WebsiteStudioIcon = Globe
