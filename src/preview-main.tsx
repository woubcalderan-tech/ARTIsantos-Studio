import { createBrowserRouter } from 'react-router-dom'
import { mount } from './app/mount'
import { adminRoutes, publicAdminDemo } from './app/router/admin-routes'
import { adminPaths } from './app/router/admin-paths'
import { storefrontRoutes } from './app/router/storefront-routes'
import '@fontsource-variable/bodoni-moda'
import '@fontsource-variable/bodoni-moda/wght-italic.css'
import './styles/storefront.css'
import './styles/admin.css'
import './styles/website-studio.css'
import './styles/media-library.css'

mount(() => createBrowserRouter([
  ...storefrontRoutes(import.meta.env.MODE === 'pages' ? adminPaths.adminDemo : undefined), ...adminRoutes(), ...publicAdminDemo(),
], { basename: import.meta.env.BASE_URL }), 'preview')
