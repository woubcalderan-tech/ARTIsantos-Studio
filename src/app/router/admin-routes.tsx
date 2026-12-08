import { Navigate, type RouteObject } from 'react-router-dom'
import { AdminDemoLayout, AdminLayout, AdminError, AdminNotFound } from '../layouts/AdminLayout'
import { demoSession } from '../providers/demo-session'
import { adminPath, demoAdminPath, adminPaths } from './admin-paths'
import { LoadingState } from '../../components/ui/primitives'
import { AdminDashboard, DepartmentPage } from '../../features/admin/AdminPages'
import { departments } from '../../features/admin/departments'
import { studioPages } from '../../features/website-studio/navigation'

const session = () => ({ active: demoSession.active(), available: demoSession.available() })

export function adminRoutes(): RouteObject[] {
  return [
    ...(import.meta.env.MODE === 'admin' ? [{ path: adminPaths.login, element: <AdminLayout login />, loader: session }] : []),
    {
      path: adminPath(adminPaths.admin), element: <AdminLayout />, errorElement: <AdminError />, HydrateFallback: LoadingState,
      loader: session,
      children: [{ errorElement: <AdminError />, children: [
        { index: true, element: <AdminDashboard />, loader: async () =>
          import.meta.env.DEV && demoSession.active() ? (await import('../../data/adapters/admin-fixtures')).adminFixtures.dashboard() : null },
        ...(import.meta.env.DEV ? [
          { path: adminPath(adminPaths.websiteStudio), element: <Navigate to={adminPath(adminPaths.studioHomepage)} replace /> },
          { path: adminPath(adminPaths.studioHomepage), lazy: async () => ({ Component: (await import('../../features/website-studio/HomepageEditor')).HomepageEditor }) },
          { path: adminPath(adminPaths.studioMedia), lazy: async () => ({ Component: (await import('../../features/media-library/MediaLibraryPage')).MediaLibraryPage }) },
          ...studioPages.filter(({ path }) => path !== adminPaths.studioHomepage && path !== adminPaths.studioMedia).map(({ path, label }) => ({
            path: adminPath(path), element: <DepartmentPage title={label}
              description="This template workspace is planned for a future milestone." />,
          })),
        ] : []),
        ...departments.map(({ path, label, description }) => ({ path: adminPath(path), element: <DepartmentPage title={label} description={description} /> })),
        { path: adminPaths.fallback, element: <AdminNotFound /> },
      ] }],
    },
  ]
}

export function publicAdminDemo(): RouteObject[] {
  return import.meta.env.MODE === 'pages' ? [{
    path: adminPaths.adminDemo, element: <AdminDemoLayout />, HydrateFallback: LoadingState,
    children: [
      { index: true, element: <AdminDashboard readOnly />, loader: async () => (await import('../../data/fixtures/admin')).dashboard },
      ...departments.map(({ path, label, description }) => ({
        path: demoAdminPath(path), element: <DepartmentPage title={label} description={description} readOnly />,
      })),
      { path: adminPaths.fallback, element: <AdminNotFound readOnly /> },
    ],
  }] : []
}
