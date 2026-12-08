import { useEffect, useReducer, useRef, useState } from 'react'
import { Eye, EyeOff, GripVertical, Home, Image as ImageIcon, Monitor, MoreVertical, PanelLeft, PanelRight, Redo2, Rocket, Smartphone, Tablet, Undo2 } from 'lucide-react'
import { useHref, useOutletContext } from 'react-router-dom'
import { PageTitle } from '../../components/ui/primitives'
import { paths } from '../../app/router/paths'
import { approvedDraft, homepageSections, homepageSectionVisible, type HomepageSectionId } from '../homepage/registry'
import { draftReducer, initialDraftHistory, sameDraft, type ChangeDraft } from './draft-history'
import { MediaPickerContext, type MediaSelection } from '../media-library/media-picker-context'
import { MediaPickerDialog } from '../media-library/MediaPickerDialog'
import { useMediaLease } from '../media-library/use-media-lease'
import { HomepageInspector } from './HomepageInspector'
import { previewQuery, type PreviewUpdate } from '../homepage/HomepagePreview'
import { storefrontOrigin } from '../../app/application-urls'

const devices = {
  Desktop: { width: 1440, height: 900, icon: Monitor },
  Tablet: { width: 768, height: 1024, icon: Tablet },
  Mobile: { width: 390, height: 844, icon: Smartphone },
}
type Device = keyof typeof devices
function PreviewFrame({ device, update, select }: {
  device: Device
  update: PreviewUpdate
  select(id: HomepageSectionId): void
}) {
  const localHref = useHref(paths.home + previewQuery)
  const standalone = import.meta.env.MODE === 'admin'
  const origin = standalone ? storefrontOrigin() : window.location.origin
  const src = standalone ? new URL(localHref, origin).href : localHref
  const iframe = useRef<HTMLIFrameElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [available, setAvailable] = useState({ width: 0, height: 0 })
  const [ready, markReady] = useReducer((count: number) => count + 1, 0)
  const { width, height: presetHeight } = devices[device]
  const scale = Math.min(1, available.width / width)
  const height = device === 'Desktop' && scale > 0
    ? Math.max(presetHeight, Math.floor(available.height / scale)) : presetHeight

  useEffect(() => {
    const target = stage.current
    if (!target) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setAvailable({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== origin || event.source !== iframe.current?.contentWindow) return
      if (event.data?.type === 'website-studio:ready') markReady()
      if (event.data?.type === 'website-studio:select') {
        const section = homepageSections.find(({ id }) => id === event.data.section)
        if (section) select(section.id)
      }
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [origin, select])

  useEffect(() => {
    iframe.current?.contentWindow?.postMessage(update, origin)
  }, [update, ready, origin])

  return <div className="studio-stage" aria-label="Storefront preview">
    <div className="studio-preview-size" aria-live="polite">{device} · {width} × {height}</div>
    <div className="studio-stage-inner" ref={stage}>
      <div className="studio-frame-shell" style={{ width: width * scale, height: height * scale }}>
        <iframe title="Live homepage preview" ref={iframe} src={src} width={width} height={height}
          onLoad={markReady} style={{ transform: 'scale(' + scale + ')' }} />
      </div>
    </div>
  </div>
}

export function HomepageEditor() {
  const { sidebarOpen, toggleSidebar } = useOutletContext<{ sidebarOpen: boolean; toggleSidebar(): void }>()
  const [device, setDevice] = useState<Device>('Desktop')
  const [structureOpen, setStructureOpen] = useState(true)
  const [inspectorOpen, setInspectorOpen] = useState(true)
  const [selected, setSelected] = useState<HomepageSectionId>('hero')
  const [request, setRequest] = useState(0)
  const [history, dispatch] = useReducer(draftReducer, initialDraftHistory)
  const reserve = useMediaLease(history)
  const [mediaSelection, setMediaSelection] = useState<MediaSelection | null>(null)
  const draft = history.present
  const approved = sameDraft(draft, approvedDraft)
  const ordered = draft.sections.every((item, index) => item.id === approvedDraft.sections[index]?.id)
  const change: ChangeDraft = (edit, group) => dispatch({ type: 'edit', edit, group })
  const section = homepageSections.find(({ id }) => id === selected) ?? homepageSections[2]
  const base = import.meta.env.BASE_URL

  return <div className="studio-editor">
    <PageTitle title="Homepage editor" />
    <header className="studio-toolbar">
      <div className="studio-toolbar-group">
        <button type="button" title="Toggle Admin Central sidebar" aria-label="Toggle Admin Central sidebar" aria-expanded={sidebarOpen} onClick={toggleSidebar}><PanelLeft size={17} /></button>
        <Home size={21} aria-hidden="true" /><h1>Homepage editor</h1>
      </div>
      <div className="studio-devices" role="group" aria-label="Preview device">
        {(Object.keys(devices) as Device[]).map((name) => {
          const Icon = devices[name].icon
          return <button type="button" key={name} aria-label={name + ' preview'} aria-pressed={device === name} title={name + ' preview'} onClick={() => setDevice(name)}><Icon size={18} /></button>
        })}
      </div>
      <div className="studio-toolbar-group studio-actions">
        <span role="status" className="studio-status">{approved ? 'Approved defaults' : 'Unsaved draft'}</span>
        <button type="button" aria-label="Undo" title="Undo" disabled={!history.past.length} onClick={() => dispatch({ type: 'undo' })}><Undo2 size={17} /></button>
        <button type="button" aria-label="Redo" title="Redo" disabled={!history.future.length} onClick={() => dispatch({ type: 'redo' })}><Redo2 size={17} /></button>
        <button className="studio-save" type="button" disabled title="Draft persistence is unavailable">Save Draft</button>
        <button className="studio-publish" type="button" disabled title="Publishing is unavailable"><Rocket size={15} /> Publish</button>
        <details className="studio-menu">
          <summary aria-label="Additional actions" title="Additional actions"><MoreVertical size={18} /></summary>
          <div>
            <button type="button" disabled={ordered} onClick={() => change((next) => {
              const visibility = new Map(next.sections.map((item) => [item.id, item.visible]))
              next.sections = approvedDraft.sections.map((item) => ({ ...item, visible: visibility.get(item.id) ?? true }))
            })}>Restore approved order</button>
            <button type="button" disabled={approved} onClick={(event) => {
            dispatch({ type: 'reset' })
            const menu = event.currentTarget.closest('details')
            if (menu) {
              menu.open = false
              menu.querySelector('summary')?.focus()
            }
          }}>Restore approved values</button></div>
        </details>
      </div>
    </header>

    <div className="studio-panels" data-structure={structureOpen} data-inspector={inspectorOpen}>
      <aside className="studio-panel studio-structure" aria-label="Homepage structure">
        <header><button type="button" title="Toggle page structure" aria-label="Toggle page structure" aria-expanded={structureOpen} onClick={() => setStructureOpen(!structureOpen)}><PanelLeft size={18} /></button>{structureOpen && <h2>Homepage structure</h2>}</header>
        {structureOpen && <>
          <p>Choose a section to inspect.</p>
          <ol>{draft.sections.map(({ id }) => {
            const visible = homepageSectionVisible(draft, id)
            const entry = homepageSections.find((item) => item.id === id)
            if (!entry) return null
            return <li key={id}><button type="button" className="studio-section" aria-pressed={id === selected} onClick={() => {
              setSelected(id)
              setRequest((current) => current + 1)
            }}>
              <GripVertical aria-hidden="true" size={14} className="studio-reorder" />
              {'thumbnail' in entry ? <img src={base + entry.thumbnail} alt="" /> : <span className="studio-section-icon"><ImageIcon size={16} aria-hidden="true" /></span>}
              <span>{entry.label}</span><span title={visible ? 'Visible' : 'Hidden'} aria-label={visible ? 'Visible' : 'Hidden'}>{visible ? <Eye size={15} /> : <EyeOff size={15} />}</span>
            </button></li>
          })}</ol>
        </>}
      </aside>

      <PreviewFrame device={device} update={{ type: 'website-studio:update', draft, section: selected, sectionRequest: request }}
        select={setSelected} />

      <aside className="studio-panel studio-inspector" aria-label="Section settings">
        <header><button type="button" title="Toggle section settings" aria-label="Toggle section settings" aria-expanded={inspectorOpen} onClick={() => setInspectorOpen(!inspectorOpen)}><PanelRight size={18} /></button>{inspectorOpen && <h2>{section.label}</h2>}</header>
        {inspectorOpen && <>
          <p>{section.scope === 'global' ? 'Shared storefront element.' : 'Homepage section settings.'}</p>
          <div onBlur={() => dispatch({ type: 'seal' })}>
            <MediaPickerContext.Provider value={(item) => setMediaSelection({
              ...item, location: 'Homepage / ' + section.label + (item.location ? ' / ' + item.location : ''),
            })}>
              <HomepageInspector key={selected} section={selected} draft={draft} change={change} />
            </MediaPickerContext.Provider>
          </div>
        </>}
      </aside>
    </div>
    {mediaSelection && <MediaPickerDialog selection={mediaSelection} reserve={reserve}
      close={() => setMediaSelection(null)} />}
  </div>
}
