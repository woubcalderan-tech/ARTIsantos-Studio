import { useContext, useId, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ChevronDown } from 'lucide-react'
import { focalPositions, localStudioMedia } from '../../data/fixtures/studio-media'
import type { EditableImage, MediaSlotSpecification } from '../../domain/contracts/template-content'
import { isManagedImage, mediaReference } from '../../domain/contracts/media'
import { artworkImageUrl } from '../../lib/artwork-media'
import { MediaPickerContext } from '../media-library/media-picker-context'
import { studioDestinations } from '../homepage/validate-draft'

export function InspectorGroup({ label, children, open, thumbnail }: { label: string; children: ReactNode; open?: boolean; thumbnail?: string }) {
  return <details className="studio-inspector-group" open={open}>
    <summary>{thumbnail ? <span className="studio-slide-summary">
      <img src={artworkImageUrl(thumbnail, 360)} alt="" />{label}
    </span> : label}<ChevronDown size={15} aria-hidden="true" /></summary>
    <div>{children}</div>
  </details>
}

export function TextField({ label, value, onChange, max = 80, multiline = false, optional = false }: {
  label: string; value: string; onChange(value: string, group: string): void
  max?: number; multiline?: boolean; optional?: boolean
}) {
  const id = useId()
  const [invalid, setInvalid] = useState<string | null>(null)
  const props = {
    id,
    value: invalid ?? value,
    required: !optional,
    'aria-invalid': invalid !== null,
    'aria-describedby': invalid !== null ? id + '-error' : undefined,
    onBlur: () => setInvalid(null),
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const input = event.currentTarget.value
      const valid = input.length <= max && (optional || Boolean(input.trim()))
      setInvalid(valid ? null : input)
      if (valid) onChange(input, id)
    },
  }
  return <div className="studio-field"><label htmlFor={id}>{label}</label>
    {multiline ? <textarea {...props} rows={3} /> : <input {...props} />}
    {invalid !== null && <span id={id + '-error'} role="status">
      {invalid.length > max ? 'Use ' + max + ' characters or fewer.' : 'Enter text to update the preview.'}
    </span>}
  </div>
}

export function ChoiceField({ label, value, options, onChange }: {
  label: string; value: string; options: readonly (readonly [string, string])[]; onChange(value: string): void
}) {
  const id = useId()
  return <div className="studio-field"><label htmlFor={id}>{label}</label>
    <select id={id} value={value} onChange={(event) => onChange(event.currentTarget.value)}>
      {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select>
  </div>
}

export function LinkField({ label, value, onChange }: { label: string; value: string; onChange(value: string): void }) {
  const options = new Map<string, string>(studioDestinations.map(([name, to]) => [to, name]))
  if (!options.has(value)) options.set(value, 'Approved destination')
  return <ChoiceField label={label} value={value} options={[...options]} onChange={onChange} />
}

export function MoveButtons({ label, index, count, move }: {
  label: string; index: number; count: number; move(index: number): void
}) {
  return <div className="studio-move">
    <button type="button" disabled={index <= 0} aria-label={'Move ' + label + ' up'} title={'Move ' + label + ' up'} onClick={() => move(index - 1)}><ArrowUp size={14} /></button>
    <button type="button" disabled={index >= count - 1} aria-label={'Move ' + label + ' down'} title={'Move ' + label + ' down'} onClick={() => move(index + 1)}><ArrowDown size={14} /></button>
  </div>
}

export function moveItem<Item>(items: Item[], from: number, to: number) {
  const item = items[from]
  if (item === undefined || to < 0 || to >= items.length) return
  items.splice(from, 1)
  items.splice(to, 0, item)
}

export function MediaGuidance({ spec }: { spec: MediaSlotSpecification }) {
  return <>{spec.variants.map(({ viewport, aspectRatio, pixels, orientation, crop }) =>
      <div className="studio-media-spec" key={viewport}>
        <small>{viewport}</small>
        <strong>Recommended aspect ratio: {aspectRatio.join(':')}</strong>
        <small>Recommended resolution: {pixels.join(' × ')} px</small>
        <small>Orientation: {orientation} · Cover fit · {crop === 'center' ? 'Centered crop' : 'Adjustable focal position'}</small>
      </div>
    )}</>
}

export function ImageField({ spec, image, onChange, title = spec.label, onClear, fallback, location = '' }: {
  spec: MediaSlotSpecification; image: EditableImage
  onChange(image: EditableImage, group?: string): void
  title?: string; onClear?(): void; fallback?: string; location?: string
}) {
  const picker = useContext(MediaPickerContext)
  const [cropView, setCropView] = useState(spec.variants[0]?.viewport ?? '')
  const [dimensions, setDimensions] = useState<{ src: string; width: number; height: number }>()
  const [failed, setFailed] = useState('')
  const current = !isManagedImage(image.src) && dimensions?.src === image.src ? dimensions : undefined
  const variant = spec.variants.find(({ viewport }) => viewport === cropView) ?? spec.variants[0]
  const name = localStudioMedia.find(({ src }) => src === image.src)?.label ?? (isManagedImage(image.src) ? 'Media Library image' : 'Repository image')
  if (!variant) return null
  const warning = current && spec.variants.map(({ viewport, aspectRatio: [w, h], pixels }) => {
    const croppedWidth = Math.min(current.width, current.height * w / h)
    const croppedHeight = Math.min(current.height, current.width * h / w)
    const crop = Math.abs((current.width / current.height) / (w / h) - 1) > .12
    const low = croppedWidth < pixels[0] || croppedHeight < pixels[1]
    return crop || low ? viewport + ': ' + [crop && 'the image will crop to fit', low && 'resolution below recommendation after fitting'].filter(Boolean).join(' and ') + '.' : null
  }).filter(Boolean)
  return <fieldset className="studio-image-field"><legend>{title}</legend>
    <MediaGuidance spec={spec} />
    {spec.variants.length > 1 && <ChoiceField label="Preview crop" value={cropView}
      options={spec.variants.map(({ viewport }) => [viewport, viewport])} onChange={setCropView} />}
    <img className="studio-image-preview" src={artworkImageUrl(image.src, 480)} alt=""
      style={{ aspectRatio: variant.aspectRatio.join(' / '), objectPosition: image.focalPoint || undefined }}
      onLoad={(event) => setDimensions({ src: image.src, width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })}
      onError={() => setFailed(image.src)} />
    <small>{name}{current && ' · ' + current.width + ' × ' + current.height + ' px'}</small>
    {fallback && <p>{fallback}</p>}
    {failed === image.src && <p className="studio-media-warning" role="status">This file could not be previewed.</p>}
    {warning?.map((message) => <p className="studio-media-warning" key={message} role="status">{message}</p>)}
    {picker && <button type="button" className="studio-small-button" onClick={() => picker({
      spec, location, field: title, initialSource: image.src, initialFocal: image.focalPoint,
      confirm: (asset, focalPoint) => onChange({ src: mediaReference(asset), alt: asset.alt, focalPoint }),
    })}>Choose {title.toLowerCase()}</button>}
    <TextField label={title + ' alternative text'} value={image.alt} optional max={120}
      onChange={(alt, group) => onChange({ ...image, alt }, group)} />
    {spec.variants.some(({ crop }) => crop === 'focal-point') &&
      <ChoiceField label={title + ' positioning'} value={image.focalPoint ?? ''} options={focalPositions}
        onChange={(focalPoint) => onChange({ ...image, focalPoint })} />}
    {onClear && <button className="studio-small-button" type="button" onClick={onClear}>Restore original cover</button>}
  </fieldset>
}

export interface SelectionOption {
  id: string
  name: string
  thumbnail?: string
  detail?: string
}

export function CatalogPicker({ label, value, options, onChange }: {
  label: string; value: string; options: readonly SelectionOption[]; onChange(value: string): void
}) {
  const [query, setQuery] = useState('')
  const current = options.find(({ id }) => id === value)
  const matching = options.filter(({ name, detail }) => (name + ' ' + (detail ?? '')).toLowerCase().includes(query.trim().toLowerCase()))
  return <div className="studio-catalog-picker">
    <div className="studio-field"><label>Search {label.toLowerCase()}
      <input type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
    </label></div>
    {current && <div className="studio-catalog-current">
      {current.thumbnail && <img src={import.meta.env.BASE_URL + current.thumbnail} alt="" />}
      <span><strong>{current.name}</strong><small>{current.detail}</small></span>
    </div>}
    {matching.length ? <ChoiceField label={label} value={value} options={[
      ['', 'Choose an option'], ...matching.map(({ id, name }) => [id, name] as const),
    ]} onChange={(id) => { if (id) { onChange(id); setQuery('') } }} /> : <p>No matches.</p>}
  </div>
}
