import { useEffect, useRef, useState } from 'react'
import { demoSession } from '../../app/providers/demo-session'
import { previewAdminOrigin } from '../../app/application-urls'
import { homepageSections, publishedHomepage, type HomepageDraft, type HomepageSectionId } from './registry'
import { validHomepageDraft } from './validate-draft'

export const previewQuery = '?website-studio=preview'

export interface PreviewUpdate {
  type: 'website-studio:update'
  draft: HomepageDraft
  section: HomepageSectionId
  sectionRequest: number
}

export function useHomepagePreview() {
  const [revision, setRevision] = useState(publishedHomepage)
  const lastScroll = useRef(0)
  const [selection, setSelection] = useState<{ id: HomepageSectionId; request: number }>({ id: 'hero', request: 0 })

  useEffect(() => {
    const origin = previewAdminOrigin()
    function receive(event: MessageEvent<PreviewUpdate>) {
      if (event.origin !== origin || event.source !== window.parent || event.data?.type !== 'website-studio:update') return
      const { draft, section, sectionRequest } = event.data
      if (validHomepageDraft(draft)) {
        setRevision({ ...publishedHomepage, content: draft.content, sections: draft.sections, status: 'draft' })
      }
      if (homepageSections.some(({ id }) => id === section) && Number.isSafeInteger(sectionRequest)) {
        setSelection((current) => current.id === section && current.request === sectionRequest
          ? current : { id: section, request: sectionRequest })
      }
    }
    function select(event: MouseEvent) {
      const target = event.target
      if (!(target instanceof Element)) return
      if (target.closest('a:not([href^="#"])')) event.preventDefault()
      const section = homepageSections.find(({ selector }) => target.closest(selector))
      if (section) window.parent.postMessage({ type: 'website-studio:select', section: section.id }, origin)
    }
    window.addEventListener('message', receive)
    document.addEventListener('click', select, true)
    window.parent.postMessage({ type: 'website-studio:ready' }, origin)
    return () => {
      window.removeEventListener('message', receive)
      document.removeEventListener('click', select, true)
    }
  }, [])

  useEffect(() => {
    const section = homepageSections.find(({ id }) => id === selection.id)
    const element = section && document.querySelector(section.selector)
    if (!element) return
    element.classList.add('studio-preview-selected')
    if (selection.request > 0 && lastScroll.current !== selection.request) {
      lastScroll.current = selection.request
      element.scrollIntoView({ block: 'start' })
    }
    return () => element.classList.remove('studio-preview-selected')
  }, [selection, revision.sections])

  return revision
}

export function isHomepagePreview(pathname: string, search: string) {
  return import.meta.env.DEV && pathname === '/' && window.parent !== window
    && new URLSearchParams(search).get('website-studio') === 'preview'
    && (import.meta.env.MODE === 'storefront' || demoSession.active())
}
