import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/bodoni-moda'
import '@fontsource-variable/bodoni-moda/wght-italic.css'
import { createStudioRouter } from './app/router/router'
import { services } from './data/adapters/fixtures'
import './styles/tokens.css'
import './styles/storefront.css'
import './styles/admin.css'

const router = createStudioRouter(services)
createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>)
