import { createBrowserRouter } from 'react-router-dom'
import { mount } from './app/mount'
import '@fontsource-variable/bodoni-moda'
import '@fontsource-variable/bodoni-moda/wght-italic.css'
import './styles/storefront.css'

if (import.meta.env.DEV) {
  const { storefrontRoutes } = await import('./app/router/storefront-routes')
  mount(() => createBrowserRouter(storefrontRoutes(), { basename: import.meta.env.BASE_URL }), 'storefront')
} else {
  mount(null, 'storefront')
}
