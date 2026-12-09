import { createBrowserRouter } from 'react-router-dom'
import { mount } from './app/mount'
import { adminRoutes } from './app/router/admin-routes'
import './styles/admin.css'

declare const __STUDIO_STAFF_AUTH__: boolean

if (__STUDIO_STAFF_AUTH__) {
  const { staffRoutes } = await import('./app/router/staff-routes')
  mount(() => createBrowserRouter(staffRoutes(), { basename: import.meta.env.BASE_URL }), 'admin')
} else {
  if (import.meta.env.DEV) {
    await Promise.all([import('./styles/website-studio.css'), import('./styles/media-library.css')])
  }
  mount(() => createBrowserRouter(adminRoutes(), { basename: import.meta.env.BASE_URL }), 'admin')
}
