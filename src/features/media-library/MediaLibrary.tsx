import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronRight, Cloud, Folder, FolderPlus, Grid2X2, Image as ImageIcon, List, PanelLeft, PanelRight, Search, Star, Upload, X } from 'lucide-react'
import { PageTitle } from '../../components/ui/primitives'
import { imageOrientation, imageRatio, mediaReference, type MediaAction, type MediaAsset, type MediaFolder, type MediaSnapshot } from '../../domain/contracts/media'
import { MediaGuidance } from '../website-studio/inspector-fields'
import { AssetInspector, compatibility, formatBytes, imageDate, protection } from './AssetInspector'
import { assetUrl, mediaService } from './local-media-service'
import type { MediaSelection } from './media-picker-context'
import { useMediaUploads } from './use-media-uploads'

type Props = {
  toggleSidebar?(): void
  sidebarOpen?: boolean
  selection?: MediaSelection
  cancel?(): void
  confirm?(asset: MediaAsset, focal: string): Promise<void>
}

type Filters = { type: string; orientation: string; ratio: string; resolution: string; usage: string; compatible: boolean }
const initialFilters: Filters = { type: '', orientation: '', ratio: '', resolution: '', usage: '', compatible: false }
const ratios = [['1:1', 1], ['3:4', .75], ['4:5', .8], ['4:3', 4 / 3], ['16:9', 16 / 9]] as const
const chunkSize = 36

function folderSet(folders: MediaFolder[], folderId: string) {
  const members = new Set([folderId])
  const queue = [folderId]
  for (const parent of queue) for (const folder of folders) {
    if (folder.parentId !== parent || members.has(folder.id)) continue
    members.add(folder.id)
    queue.push(folder.id)
  }
  return members
}

function sortAssets(assets: MediaAsset[], sort: string) {
  return assets.sort((left, right) => {
    if (sort === 'name') return left.name.localeCompare(right.name)
    if (sort === 'size') return right.bytes - left.bytes
    if (sort === 'resolution') return right.width * right.height - left.width * left.height
    const date = (asset: MediaAsset) => asset.addedAt ? Date.parse(asset.addedAt) : 0
    return sort === 'oldest' ? date(left) - date(right) : date(right) - date(left)
  })
}

function countFolder(data: MediaSnapshot, folder: string) {
  const members = folderSet(data.folders, folder)
  return data.assets.filter(({ folderId }) => members.has(folderId)).length
}

function FolderTree({ data, active, choose }: { data: MediaSnapshot; active: string; choose(id: string): void }) {
  const [closed, setClosed] = useState<Set<string>>(new Set())
  function branch(parent: string | null) {
    return <ul>{data.folders.filter(({ parentId }) => parentId === parent).map((folder) => {
      const nested = data.folders.some(({ parentId }) => parentId === folder.id)
      const expanded = nested && !closed.has(folder.id)
      return <li key={folder.id}>
        <div className="ml-folder-row" data-active={active === folder.id}>
          {nested ? <button type="button" aria-label={'Toggle ' + folder.name + ' subfolders'} aria-expanded={expanded}
            onClick={() => setClosed((current) => {
              const next = new Set(current)
              if (next.has(folder.id)) next.delete(folder.id)
              else next.add(folder.id)
              return next
            })}>{expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</button> : <span className="ml-folder-align" />}
          <button type="button" className="ml-folder-pick" aria-pressed={active === folder.id} onClick={() => choose(folder.id)}>
            <Folder size={15} aria-hidden="true" /><span>{folder.name}</span><small>{countFolder(data, folder.id)}</small>
          </button>
        </div>
        {expanded && branch(folder.id)}
      </li>
    })}</ul>
  }
  return <>
    <button className="ml-virtual-folder" type="button" aria-pressed={active === 'all'} onClick={() => choose('all')}>
      <Folder size={17} aria-hidden="true" /><span>All Media</span><small>{data.assets.length}</small>
    </button>
    <button className="ml-virtual-folder" type="button" aria-pressed={active === 'favorites'} onClick={() => choose('favorites')}>
      <Star size={16} aria-hidden="true" /><span>Favorites</span><small>{data.assets.filter((asset) => asset.favorite).length}</small>
    </button>
    {branch(null)}
  </>
}

function FolderForm({ data, parent, folder, cancel, save }: {
  data: MediaSnapshot; parent: string; folder?: MediaFolder; cancel(): void; save(action: MediaAction): Promise<boolean>
}) {
  const blocked = folder ? folderSet(data.folders, folder.id) : new Set<string>()
  const [saving, setSaving] = useState(false)
  return <form className="ml-folder-form" onSubmit={(event) => {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setSaving(true)
    void save({
      type: 'folder', id: folder?.id, name: String(fields.get('name')),
      parentId: String(fields.get('parent')) || null,
    }).then((success) => { if (success) cancel() }).finally(() => setSaving(false))
  }}>
    <label>Folder name<input name="name" defaultValue={folder?.name} maxLength={60} required /></label>
    <label>Parent folder<select name="parent" defaultValue={folder ? folder.parentId ?? '' : parent}>
      <option value="">Top level</option>
      {data.folders.filter(({ id }) => !blocked.has(id)).map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
    </select></label>
    <div className="ml-action-row">
      <button type="submit" disabled={saving}>{folder ? 'Save folder' : 'Create folder'}</button>
      <button type="button" onClick={cancel}>Cancel</button>
    </div>
  </form>
}

export function MediaLibrary({ toggleSidebar, sidebarOpen, selection, confirm, cancel }: Props) {
  const [data, setData] = useState<MediaSnapshot>()
  const [folder, setFolder] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')
  const [filters, setFilters] = useState(initialFilters)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [limit, setLimit] = useState(chunkSize)
  const [selected, setSelected] = useState<string[]>([])
  const [focal, setFocal] = useState(selection?.initialFocal ?? '')
  const [foldersOpen, setFoldersOpen] = useState(() => window.innerWidth >= 900)
  const [inspectorOpen, setInspectorOpen] = useState(() => window.innerWidth >= 900)
  const [folderForm, setFolderForm] = useState<'create' | 'edit' | null>(null)
  const [notice, setNotice] = useState('')
  const [problem, setProblem] = useState('')
  const [saving, setSaving] = useState(false)
  const [movingTo, setMovingTo] = useState('')
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const seeded = useRef(false)
  const alive = useRef(false)

  const refresh = useCallback(async () => {
    try {
      const next = await mediaService.list()
      if (!alive.current) return
      setData(next)
      setProblem('')
      if (!seeded.current) {
        seeded.current = true
        const initial = selection ? next.assets.find((asset) => mediaReference(asset) === selection.initialSource)
          : next.assets.find(({ legacyPath }) => legacyPath === 'images/hero.webp')
        if (initial) setSelected([initial.id])
      } else setSelected((current) => current.filter((id) => next.assets.some((asset) => asset.id === id)))
    } catch (error) { if (alive.current) setProblem(error instanceof Error ? error.message : 'The library could not be loaded.') }
  }, [selection])

  useEffect(() => {
    alive.current = true
    void refresh()
    const resume = () => { void refresh() }
    window.addEventListener('focus', resume)
    const timer = window.setInterval(resume, 20_000)
    return () => {
      alive.current = false
      clearInterval(timer)
      window.removeEventListener('focus', resume)
    }
  }, [refresh])

  const uploads = useMediaUploads(refresh)
  const folders = data?.folders ?? []
  const visibleFolder = folders.find(({ id }) => id === folder)
  const uploadFolder = visibleFolder?.id ?? 'homepage'
  const current = data?.assets.find(({ id }) => selected.length === 1 && id === selected[0])
  const assetUsage = current && data ? data.usage.filter(({ assetId }) => assetId === current.id) : []
  const used = new Set(data?.usage.filter(({ state }) => state !== 'history').map(({ assetId }) => assetId))
  const members = folderSet(folders, folder)
  const results = sortAssets((data?.assets ?? []).filter((asset) => {
    const folderName = folders.find(({ id }) => id === asset.folderId)?.name ?? ''
    const inFolder = folder === 'all' || folder === 'favorites' && asset.favorite || members.has(asset.folderId)
    const words = [asset.name, asset.filename, asset.alt, folderName].join(' ').toLowerCase()
    const classification = imageOrientation(asset.width, asset.height)
    const matchesRatio = ratios.some(([label, value]) => label === filters.ratio && Math.abs(asset.width / asset.height / value - 1) <= 0.04)
    const other = ratios.every(([, value]) => Math.abs(asset.width / asset.height / value - 1) > 0.04)
    const compatible = !selection || !filters.compatible || compatibility(asset, selection).some(({ crop }) => !crop)
    return inFolder && words.includes(query.trim().toLowerCase()) && (!filters.type || filters.type === asset.mime)
      && (!filters.orientation || filters.orientation === classification)
      && (!filters.ratio || matchesRatio || filters.ratio === 'other' && other)
      && (!filters.resolution || Math.max(asset.width, asset.height) >= Number(filters.resolution))
      && (!filters.usage || (filters.usage === 'used') === used.has(asset.id)) && compatible
  }), sort)
  const visible = results.slice(0, limit)

  function choose(id: string, multi = false) {
    setSelected((previous) => multi ? previous.includes(id) ? previous.filter((entry) => entry !== id) : [...previous, id] : [id])
    setFocal(selection?.initialFocal ?? '')
    setInspectorOpen(true)
  }

  function filter(key: keyof Filters, value: string | boolean) {
    setFilters((previous) => ({ ...previous, [key]: value }))
    setLimit(chunkSize)
  }

  async function act(action: MediaAction) {
    setProblem('')
    setNotice('')
    try {
      const result = await mediaService.act(action)
      await refresh()
      setNotice(action.type === 'delete'
        ? result.deleted + ' deleted. ' + result.protected + ' protected.'
        : action.type === 'folder' ? 'Folder saved.' : 'Library updated.')
      return true
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'The operation failed.')
      return false
    }
  }

  function remove(ids: string[]) {
    if (window.confirm('Delete eligible unused images and their optimized versions? Protected images will stay in the library.')) {
      void act({ type: 'delete', ids })
    }
  }

  function acceptFiles(files: FileList | File[]) {
    if (files.length) uploads.add(files, uploadFolder)
  }

  return <div className={'media-library' + (selection ? ' ml-selection' : '')}
    data-folders={foldersOpen} data-inspector={inspectorOpen}>
    {!selection && <PageTitle title="Media Library" />}
    <header className="ml-toolbar">
      <div className="ml-title">
        {toggleSidebar && <button type="button" aria-label="Toggle Admin Central sidebar" aria-expanded={sidebarOpen} onClick={toggleSidebar}><PanelLeft size={18} /></button>}
        <div><small>Website Studio / Media Library</small><h1>{selection ? 'Select an image' : 'Media Library'}</h1></div>
      </div>
      <div className="ml-action-row">
        <button type="button" aria-label="Toggle media folders" aria-expanded={foldersOpen} onClick={() => setFoldersOpen(!foldersOpen)}><Folder size={16} /></button>
        <button type="button" aria-label="Toggle asset inspector" aria-expanded={inspectorOpen} onClick={() => setInspectorOpen(!inspectorOpen)}><PanelRight size={16} /></button>
        <button type="button" className="ml-primary" onClick={() => input.current?.click()}><Upload size={16} /> Upload images</button>
        {!selection && <button type="button" onClick={() => { setFolderForm('create'); setFoldersOpen(true) }}><FolderPlus size={16} /> New folder</button>}
        {selection && <button type="button" onClick={cancel} aria-label="Close media selection"><X size={17} /></button>}
        <input ref={input} type="file" multiple hidden accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          aria-label="Image upload files" onChange={(event) => {
            if (event.currentTarget.files) acceptFiles(event.currentTarget.files)
            event.currentTarget.value = ''
          }} />
      </div>
    </header>
    {selection && <div className="ml-destination">
      <strong>{selection.location} / {selection.field}</strong>
      <details open><summary>Image requirements</summary><div><MediaGuidance spec={selection.spec} /></div></details>
    </div>}
    <div className="ml-columns">
      {foldersOpen && <aside className="ml-folders" aria-label="Media folders">
        <h2>Folders</h2>
        {data && <FolderTree data={data} active={folder} choose={(id) => { setFolder(id); setLimit(chunkSize); setFolderForm(null) }} />}
        {!selection && visibleFolder && !visibleFolder.system && <button type="button" onClick={() => setFolderForm('edit')}>Rename or move folder</button>}
        {folderForm && data && <FolderForm key={folderForm + folder} data={data} parent={visibleFolder?.id ?? ''}
          folder={folderForm === 'edit' ? visibleFolder : undefined} cancel={() => setFolderForm(null)} save={act} />}
        {data && <section className="ml-storage" aria-label="Media storage">
          <h3><Cloud size={16} /> Media storage</h3>
          <strong>{formatBytes(data.storage.originals + data.storage.variants + data.storage.thumbnails)} total</strong>
          <small>Originals {formatBytes(data.storage.originals)}</small>
          <small>Web versions {formatBytes(data.storage.variants)}</small>
          <small>Thumbnails {formatBytes(data.storage.thumbnails)}</small>
        </section>}
      </aside>}
      <section className="ml-workspace" aria-label="Media workspace" data-dragging={dragging}
        onDragOver={(event) => { if (event.dataTransfer.types.includes('Files')) { event.preventDefault(); setDragging(true) } }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }}
        onDrop={(event) => { event.preventDefault(); setDragging(false); acceptFiles(event.dataTransfer.files) }}>
        <div className="ml-searchbar">
          <label className="ml-search"><Search size={17} /><input type="search" placeholder="Search media" aria-label="Search media" value={query}
            onChange={(event) => { setQuery(event.currentTarget.value); setLimit(chunkSize) }} /></label>
          <select aria-label="File type" value={filters.type} onChange={(event) => filter('type', event.currentTarget.value)}>
            <option value="">All types</option><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option>
          </select>
          <select aria-label="Sort media" value={sort} onChange={(event) => { setSort(event.currentTarget.value); setLimit(chunkSize) }}>
            <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="name">Name</option>
            <option value="size">File size</option><option value="resolution">Resolution</option>
          </select>
          <div className="ml-view" role="group" aria-label="Media view">
            <button type="button" aria-label="Grid view" aria-pressed={view === 'grid'} onClick={() => setView('grid')}><Grid2X2 size={16} /></button>
            <button type="button" aria-label="List view" aria-pressed={view === 'list'} onClick={() => setView('list')}><List size={16} /></button>
          </div>
        </div>
        <details className="ml-filter-row">
          <summary>Filters</summary>
          <div>
            <label>Orientation<select value={filters.orientation} onChange={(event) => filter('orientation', event.currentTarget.value)}>
              <option value="">Any</option>{['Landscape', 'Portrait', 'Square'].map((name) => <option key={name}>{name}</option>)}
            </select></label>
            <label>Aspect ratio<select value={filters.ratio} onChange={(event) => filter('ratio', event.currentTarget.value)}>
              <option value="">Any</option>{ratios.map(([label]) => <option key={label} value={label}>Approx. {label}</option>)}<option value="other">Other</option>
            </select></label>
            <label>Resolution<select value={filters.resolution} onChange={(event) => filter('resolution', event.currentTarget.value)}>
              <option value="">Any</option><option value="960">960 px or larger</option><option value="1920">1920 px or larger</option><option value="2560">2560 px or larger</option>
            </select></label>
            <label>Usage<select value={filters.usage} onChange={(event) => filter('usage', event.currentTarget.value)}>
              <option value="">Any</option><option value="used">Used</option><option value="unused">Unused</option>
            </select></label>
          </div>
        </details>
        <div className="ml-results">
          <div className="ml-action-row"><strong>{data ? results.length + ' ' + (results.length === 1 ? 'asset' : 'assets') : 'Loading media…'}</strong>
            {selection && <label><input type="checkbox" checked={filters.compatible} onChange={(event) => filter('compatible', event.currentTarget.checked)} /> Compatible proportions</label>}
            {!selection && visible.length > 0 && <button type="button" onClick={() => {
              const ids = visible.map(({ id }) => id)
              setSelected((previous) => ids.every((id) => previous.includes(id)) ? previous.filter((id) => !ids.includes(id)) : [...new Set([...previous, ...ids])])
              setInspectorOpen(true)
            }}>Select visible</button>}
          </div>
          {problem && <p className="ml-error" role="alert">{problem} <button type="button" onClick={() => void refresh()}>Reload library</button></p>}
          {notice && <p role="status">{notice}</p>}
          {uploads.jobs.length > 0 && <details className="ml-uploads" open>
            <summary>Uploads ({uploads.jobs.length})</summary>
            <ul>{uploads.jobs.map((job) => <li key={job.id}>
              <span><strong>{job.file.name}</strong> · <span className="ml-status">{job.state}</span><small>{job.message}</small></span>
              {job.state === 'uploading' && <progress max={1} value={job.progress} aria-label={'Progress for ' + job.file.name} />}
              {['pending', 'uploading'].includes(job.state) && <button type="button" onClick={() => uploads.cancel(job.id)}>Cancel upload</button>}
              {['failed', 'cancelled'].includes(job.state) && <button type="button" onClick={() => uploads.retry(job)}>Retry upload</button>}
              {job.asset && <button type="button" onClick={() => { setQuery(''); setFolder('all'); setFilters(initialFilters); choose(job.asset!.id) }}>
                Inspect image
              </button>}
            </li>)}</ul>
          </details>}
          {data && !results.length && <div className="ml-empty"><ImageIcon size={35} /><h2>No matching images</h2>
            <p>Review your filters or drop images here to upload.</p></div>}
          <ul className={view === 'grid' ? 'ml-grid' : 'ml-list'} aria-label={view === 'grid' ? 'Image grid' : 'Image list'}>
            {visible.map((asset) => <li key={asset.id} data-selected={selected.includes(asset.id)}>
              <button className="ml-card" type="button" aria-label={'Inspect ' + asset.name} aria-pressed={selected.includes(asset.id)}
                onClick={() => choose(asset.id)}>
                <img loading="lazy" src={assetUrl('thumbnail', asset.id)} alt={asset.alt || asset.name} />
                <span><strong>{asset.name}</strong>{asset.name !== asset.filename && <small>{asset.filename}</small>}
                  <small>{asset.width} × {asset.height} · {imageRatio(asset.width, asset.height)}</small></span>
                {view === 'list' && <small>{folders.find(({ id }) => id === asset.folderId)?.name} · {asset.mime} · {formatBytes(asset.bytes)}
                  {' · ' + (used.has(asset.id) ? 'Used' : 'Unused') + ' · ' + imageDate(asset.addedAt)}</small>}
              </button>
              {!selection && <input className="ml-card-check" type="checkbox" aria-label={'Select ' + asset.name}
                checked={selected.includes(asset.id)} onChange={() => choose(asset.id, true)} />}
              <button className="ml-card-favorite" type="button" aria-label={(asset.favorite ? 'Remove favorite ' : 'Favorite ') + asset.name}
                aria-pressed={asset.favorite} onClick={() => void act({ type: 'favorite', ids: [asset.id], favorite: !asset.favorite })}>
                <Star size={16} fill={asset.favorite ? 'currentColor' : 'none'} />
              </button>
            </li>)}
          </ul>
          {results.length > limit && <button type="button" onClick={() => setLimit((current) => current + chunkSize)}>Load more images</button>}
          <p className="ml-upload-hint">Drop JPEG, PNG, or WebP into this workspace to upload to {folders.find(({ id }) => id === uploadFolder)?.name ?? 'Homepage'}.
            {data && ' Limit ' + formatBytes(data.limits.bytes) + ' per file.'}</p>
        </div>
      </section>
      {inspectorOpen && <aside className="ml-inspector" aria-label="Asset inspector">
        {current && <AssetInspector key={current.id} asset={current} usage={assetUsage} selection={selection}
          folder={folders.find(({ id }) => id === current.folderId)} focal={focal} onFocal={setFocal}
          close={() => setInspectorOpen(false)} onReplace={() => input.current?.click()}
          edit={async (name, alt) => { await act({ type: 'details', id: current.id, name, alt }) }}
          remove={() => remove([current.id])} />}
        {!selection && selected.length > 0 && <div className="ml-bulk">
          <h3>{selected.length > 1 ? selected.length + ' images selected' : 'Move image'}</h3>
          <label>Move to folder<select value={movingTo} onChange={(event) => setMovingTo(event.currentTarget.value)}>
            <option value="">Choose folder</option>{folders.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}
          </select></label>
          <div className="ml-action-row">
            <button type="button" disabled={!movingTo} onClick={() => void act({ type: 'move', ids: selected, folderId: movingTo })}>Move selected</button>
            {selected.length > 1 && <>
              <button type="button" onClick={() => void act({ type: 'favorite', ids: selected, favorite: true })}>Add favorites</button>
              <button type="button" onClick={() => void act({ type: 'favorite', ids: selected, favorite: false })}>Remove favorites</button>
              <button type="button" className="ml-danger" disabled={Boolean(data && selected.every((id) => {
                const asset = data.assets.find((entry) => entry.id === id)
                return !asset || protection(asset, data.usage.filter(({ assetId }) => assetId === id))
              }))} onClick={() => remove(selected)}>Delete eligible</button>
            </>}
          </div>
        </div>}
        {!selected.length && <div className="ml-empty"><ImageIcon size={26} /><p>Select an image to inspect it.</p></div>}
      </aside>}
    </div>
    {selection && <footer className="ml-selection-footer">
      <span>{current?.name ?? 'Choose an image'}</span>
      <div className="ml-action-row">
        <button type="button" onClick={cancel}>Cancel</button>
        <button type="button" className="ml-primary" disabled={!current || saving} onClick={() => {
          if (!current || !confirm) return
          setSaving(true)
          void confirm(current, focal).catch((error: unknown) => setProblem(error instanceof Error ? error.message : 'Could not select the image.')).finally(() => setSaving(false))
        }}>Use image</button>
      </div>
    </footer>}
  </div>
}
