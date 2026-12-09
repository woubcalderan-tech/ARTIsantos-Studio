import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, type createBrowserRouter } from 'react-router-dom'
import { ErrorState } from '../components/ui/primitives'
import { canUseLocalFixtures, studioEnvironment } from '../lib/supabase-environment'
import '@fontsource-variable/inter'
import '../styles/tokens.css'

declare const __STUDIO_HAS_SUPABASE__: boolean

export function mount(createRouter: (() => ReturnType<typeof createBrowserRouter>) | null, application: 'storefront' | 'admin' | 'preview') {
  const fixtureMode = canUseLocalFixtures() || (application === 'preview' && import.meta.env.MODE === 'pages')
  const dedicatedAdmin = application === 'admin' && (import.meta.env.PROD || studioEnvironment.target === 'staging')
  if (__STUDIO_HAS_SUPABASE__ && (fixtureMode || studioEnvironment.target !== 'local')) {
    void import('../lib/supabase').catch(() => console.error('The Studio data client could not be initialized.'))
  }
  const content = createRouter && (fixtureMode || dedicatedAdmin)
    ? <RouterProvider router={createRouter()} />
    : <ErrorState title="Studio temporarily unavailable"><p>Studio data is currently unavailable.</p></ErrorState>
  createRoot(document.getElementById('root')!).render(<StrictMode>{content}</StrictMode>)
}
