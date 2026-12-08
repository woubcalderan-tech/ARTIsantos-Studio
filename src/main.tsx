import { createBrowserRouter } from 'react-router-dom'
import { mount } from './app/mount'
import { storefrontRoutes } from './app/router/storefront-routes'
import '@fontsource-variable/bodoni-moda'
import '@fontsource-variable/bodoni-moda/wght-italic.css'
import './styles/storefront.css'

mount(createBrowserRouter(storefrontRoutes(), { basename: import.meta.env.BASE_URL }))
