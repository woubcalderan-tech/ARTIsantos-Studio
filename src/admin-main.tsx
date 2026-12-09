import { createBrowserRouter } from 'react-router-dom'
import { mount } from './app/mount'
import { adminRoutes } from './app/router/admin-routes'
import './styles/admin.css'

if (import.meta.env.DEV) {
  await Promise.all([import('./styles/website-studio.css'), import('./styles/media-library.css')])
}

mount(() => createBrowserRouter(adminRoutes(), { basename: import.meta.env.BASE_URL }), 'admin')
