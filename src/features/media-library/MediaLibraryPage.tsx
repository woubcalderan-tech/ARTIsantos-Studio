import { useOutletContext } from 'react-router-dom'
import { MediaLibrary } from './MediaLibrary'

export function MediaLibraryPage() {
  const layout = useOutletContext<{ sidebarOpen: boolean; toggleSidebar(): void }>()
  return <MediaLibrary {...layout} />
}
