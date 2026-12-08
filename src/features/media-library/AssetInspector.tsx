import { useId, useState } from 'react'
import { Check, Download, Focus, Image as ImageIcon, Info, LockKeyhole, Trash2, X } from 'lucide-react'
import { imageOrientation, imageRatio, mediaReference, type MediaAsset, type MediaFolder, type MediaUsage } from '../../domain/contracts/media'
import { focalPositions } from '../../data/fixtures/studio-media'
import { MediaGuidance } from '../website-studio/inspector-fields'
import { assetUrl } from './local-media-service'
import type { MediaSelection } from './media-picker-context'

export function formatBytes(value: number) {
  if (value < 1024) return value + ' B'
  if (value < 1024 * 1024) return (value / 1024).toFixed(1) + ' KB'
  return (value / (1024 * 1024)).toFixed(2) + ' MB'
}

export function imageDate(value: string | null) {
  return value ? new Date(value).toLocaleDateString() : 'Repository asset'
}

export function protection(asset: MediaAsset, usage: MediaUsage[]) {
  if (asset.legacyPath) return 'Protected repository image'
  if (usage.some((item) => item.state === 'published')) return 'Used by published content'
  if (usage.some((item) => item.state === 'draft')) return 'Used by an active draft'
  if (usage.some((item) => item.state === 'history')) return 'Held for draft undo or redo'
  return undefined
}

function previewSource(asset: MediaAsset) {
  return asset.legacyPath ? assetUrl('thumbnail', asset.id) : mediaReference(asset) + '?width=960'
}

export function compatibility(asset: MediaAsset, selection: MediaSelection) {
  return selection.spec.variants.map(({ viewport, aspectRatio: [w, h], pixels }) => {
    const ratio = w / h
    const crop = Math.abs(asset.width / asset.height / ratio - 1) > 0.12
    const low = Math.min(asset.width, asset.height * ratio) < pixels[0] || Math.min(asset.height, asset.width / ratio) < pixels[1]
    return { viewport, crop, low }
  })
}

type InspectorProps = {
  asset: MediaAsset
  folder?: MediaFolder
  usage: MediaUsage[]
  selection?: MediaSelection
  close(): void
  edit(name: string, alt: string): Promise<void>
  remove(): void
  onFocal(value: string): void
  onReplace(): void
  focal: string
}

export function AssetInspector({ asset, folder, usage, selection, close, edit, remove, onFocal, onReplace, focal }: InspectorProps) {
  const [tab, setTab] = useState<'Details' | 'Crop & Focus' | 'Usage'>('Details')
  const variants = selection?.spec.variants
  const [ratioIndex, setRatioIndex] = useState(0)
  const [pendingFocal, setPendingFocal] = useState(focal)
  const [saved, setSaved] = useState(false)
  const [editing, setEditing] = useState(false)
  const id = useId()
  const warning = protection(asset, usage)
  const active = usage.filter(({ state }) => state !== 'history')
  const ratio = variants?.[ratioIndex]?.aspectRatio ?? [asset.width, asset.height]
  const [sampleRatio, setSampleRatio] = useState('')
  const cropRatio = sampleRatio || ratio.join(' / ')
  return <>
    <header className="ml-inspector-heading">
      <h2>{asset.name}</h2><button type="button" aria-label="Collapse asset inspector" onClick={close}><X size={17} /></button>
    </header>
    {selection && <div className="ml-guidance">
      <strong>{selection.location} / {selection.field}</strong>
      <MediaGuidance spec={selection.spec} />
      {compatibility(asset, selection).filter(({ crop, low }) => crop || low).map(({ viewport, crop, low }) =>
        <p className="ml-warning" key={viewport}>{viewport} — {crop ? 'Image will crop to cover.' : ''} {low ? 'Effective resolution is below the recommendation.' : ''}</p>)}
    </div>}
    <img className="ml-inspector-image" src={previewSource(asset)} alt={asset.alt || asset.name}
      style={tab === 'Crop & Focus' ? { aspectRatio: cropRatio, objectFit: 'cover', objectPosition: pendingFocal || undefined } : undefined} />
    <div className="ml-tabs" role="group" aria-label="Asset inspector view">
      {(['Details', 'Crop & Focus', 'Usage'] as const).map((name) => <button key={name} type="button" aria-pressed={tab === name}
        onClick={() => { setTab(name); if (name === 'Crop & Focus') setPendingFocal(focal) }}>{name}</button>)}
    </div>
    {tab === 'Details' && <div className="ml-inspector-box">
      <h3><Info size={16} /> Original file</h3>
      <dl className="ml-meta">
        <div><dt>Filename</dt><dd>{asset.filename}</dd></div>
        <div><dt>File type</dt><dd>{asset.mime}</dd></div>
        <div><dt>Dimensions</dt><dd>{asset.width} × {asset.height} px</dd></div>
        <div><dt>Aspect ratio</dt><dd>{imageRatio(asset.width, asset.height)} · {imageOrientation(asset.width, asset.height)}</dd></div>
        <div><dt>Original size</dt><dd>{formatBytes(asset.bytes)}</dd></div>
        <div><dt>Date added</dt><dd>{imageDate(asset.addedAt)}</dd></div>
        <div><dt>Folder</dt><dd>{folder?.name ?? 'Unfiled'}</dd></div>
        <div><dt>Favorite</dt><dd>{asset.favorite ? 'Yes' : 'No'}</dd></div>
        <div><dt>Processing</dt><dd className="ml-status">{asset.status}</dd></div>
      </dl>
      <p>{asset.legacyPath ? 'The repository original stays in its approved location.' : 'The uploaded original is preserved separately.'}</p>
      <a className="ml-button" href={assetUrl('original', asset.id)}><Download size={15} /> Download original</a>
      {!selection && <form className="ml-edit-form" onSubmit={(event) => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        setEditing(true)
        void edit(String(fields.get('name')), String(fields.get('alt'))).finally(() => setEditing(false))
      }}>
        <label htmlFor={id + '-name'}>Display name</label>
        <input id={id + '-name'} name="name" defaultValue={asset.name} required maxLength={160} />
        <label htmlFor={id + '-alt'}>Default alternative text</label>
        <input id={id + '-alt'} name="alt" defaultValue={asset.alt} maxLength={240} />
        <button type="submit" disabled={editing}>Update details</button>
      </form>}
      <h3><ImageIcon size={16} /> Optimized versions</h3>
      {asset.legacyPath && <p>Published references use the existing repository image.</p>}
      <ul className="ml-variants">{asset.variants.map((variant) => <li key={variant.id}>
        <span><strong>{variant.kind === 'thumbnail' ? 'Library thumbnail' : variant.width + ' px web version'}</strong>
          <small>{variant.width} × {variant.height} · {formatBytes(variant.bytes)} · WebP</small></span>
        <a className="ml-button" aria-label={'Download ' + variant.id + ' version'} href={assetUrl('variant', asset.id, variant.id)}><Download size={15} /></a>
      </li>)}</ul>
    </div>}
    {tab === 'Crop & Focus' && <div className="ml-inspector-box ml-crop">
      <h3><Focus size={16} /> Preview an image crop</h3>
      {variants && variants.length > 1 && <label>Storefront viewport
        <select value={ratioIndex} onChange={(event) => setRatioIndex(Number(event.currentTarget.value))}>
          {variants.map(({ viewport }, index) => <option value={index} key={viewport}>{viewport}</option>)}
        </select>
      </label>}
      {!variants && <label>Preview ratio<select value={sampleRatio} onChange={(event) => setSampleRatio(event.currentTarget.value)}>
        <option value="">Original proportions</option><option value="24 / 13">24:13</option><option value="4 / 3">4:3</option>
        <option value="9 / 10">9:10</option><option value="1 / 1">1:1</option>
      </select></label>}
      <label>Focal position<select value={pendingFocal} onChange={(event) => { setPendingFocal(event.currentTarget.value); setSaved(false) }}>
        {focalPositions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <div className="ml-action-row">
        <button type="button" onClick={() => { setPendingFocal(''); setSaved(false) }}>Reset</button>
        <button type="button" onClick={() => { setPendingFocal(focal); setTab('Details') }}>Cancel adjustment</button>
        <button type="button" onClick={() => { onFocal(pendingFocal); setSaved(true) }}><Check size={15} /> Apply focus</button>
      </div>
      <p role="status">{saved ? selection ? 'Focus is ready to apply when you confirm the image.' : 'Focus applied to this preview.' : selection ? 'Focus applies to this storefront image field.' : 'Choose an image from a storefront field to store a crop for that use.'}</p>
    </div>}
    {tab === 'Usage' && <div className="ml-inspector-box">
      <h3>Used in {active.length} {active.length === 1 ? 'location' : 'locations'}</h3>
      {!active.length && <p>No published or active draft references.</p>}
      <ul className="ml-usage">{active.map((entry) => <li key={entry.state + entry.key}>
        <span>{entry.label}</span><strong>{entry.state === 'published' ? 'Published' : 'Draft'}</strong>
      </li>)}</ul>
      {usage.some(({ state }) => state === 'history') && <p>Also held for undo or redo by an open draft.</p>}
    </div>}
    {!selection && <footer className="ml-inspector-support">
      <div className="ml-action-row">
        <button type="button" onClick={() => setTab('Crop & Focus')}><Focus size={15} /> Edit crop & focus</button>
        <button type="button" onClick={onReplace}><ImageIcon size={15} /> Upload another image</button>
        <button type="button" className="ml-danger" disabled={Boolean(warning)} onClick={remove}><Trash2 size={15} /> Delete</button>
      </div>
      {warning && <p className="ml-warning"><LockKeyhole size={15} /> {warning}</p>}
    </footer>}
  </>
}
