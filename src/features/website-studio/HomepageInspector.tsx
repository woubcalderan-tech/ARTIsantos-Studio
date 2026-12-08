import { useContext } from 'react'
import { collections } from '../../data/fixtures/catalog'
import { collectionCards, editorialSlides, featuredPresentation, homepageContent } from '../../data/fixtures/homepage'
import { mediaReference } from '../../domain/contracts/media'
import { MediaPickerContext } from '../media-library/media-picker-context'
import { localStudioMedia } from '../../data/fixtures/studio-media'
import type { EditableImage, MediaSlotSpecification } from '../../domain/contracts/template-content'
import { localArtworkMedia } from '../../lib/artwork-media'
import { approvedDraft, flexibleSections, homepageMedia, homepageSections, homepageSectionVisible, protectedSections, type HomepageDraft, type HomepageSectionId } from '../homepage/registry'
import type { ChangeDraft } from './draft-history'
import { CatalogPicker, ImageField, InspectorGroup, LinkField, MediaGuidance, MoveButtons, TextField, moveItem } from './inspector-fields'

type Props = { draft: HomepageDraft; change: ChangeDraft }
type Content = HomepageDraft['content']
type Field<T> = { [K in keyof T]: string extends T[K] ? K : never }[keyof T] & string
type CopySpec<T> = readonly [key: Field<T>, label: string, maximum?: number, multiline?: boolean, optional?: boolean]

function Copy<T extends object>({ props, select, fields }: { props: Props; select(content: Content): T; fields: readonly CopySpec<T>[] }) {
  const values = select(props.draft.content)
  return fields.map(([key, label, max, multiline, optional]) => <TextField key={key} label={label}
    value={String(values[key])} max={max} multiline={multiline} optional={optional}
    onChange={(value, group) => props.change(({ content }) => Object.assign(select(content), { [key]: value }), group)} />)
}

function LinkControls<T extends { label: string; to: string }>({ props, select, name = 'Button', locked = false }: {
  props: Props; select(content: Content): T; name?: string; locked?: boolean
}) {
  const link = select(props.draft.content)
  return <>
    <TextField label={name + ' label'} value={link.label} max={36}
      onChange={(label, group) => props.change(({ content }) => { select(content).label = label }, group)} />
    {!locked && <LinkField label={name + ' destination'} value={link.to}
      onChange={(to) => props.change(({ content }) => { select(content).to = to })} />}
    {locked && <p>This customer-care destination is protected.</p>}
  </>
}

function HeroInspector({ draft, change }: Props) {
  const props = { draft, change }
  const { hero } = draft.content
  const specs = homepageMedia.hero
  return <>
    <InspectorGroup label="Content" open>
      <Copy props={props} select={(content) => content.hero} fields={[
        ['eyebrow', 'Eyebrow', 48], ['headline', 'Headline', 80], ['headlineAccent', 'Emphasized headline text', 35, false, true],
        ['description', 'Description', 220, true],
      ]} />
    </InspectorGroup>
    <InspectorGroup label="Buttons and links" open>
      <LinkControls props={props} select={(content) => content.hero.primary} name="Primary button" />
      <LinkControls props={props} select={(content) => content.hero.secondary} name="Secondary button" />
    </InspectorGroup>
    <InspectorGroup label="Images and media" open>
      <ImageField spec={specs[0]} image={hero.desktop} onChange={(image, group) => change(({ content }) => {
        content.hero.desktop = { ...image, focalPoint: image.focalPoint ?? '' }
      }, group)} />
      <ImageField spec={specs[1]} image={hero.portrait} onChange={(image, group) => change(({ content }) => {
        content.hero.portrait = { ...image, focalPoint: image.focalPoint ?? '' }
      }, group)} />
    </InspectorGroup>
  </>
}

function HeaderInspector(props: Props) {
  const { draft, change } = props
  const links = draft.content.globals.navigation
  return <InspectorGroup label="Navigation links" open>
    {links.map(({ id, label }, index) => <InspectorGroup key={id} label={label}>
      <MoveButtons label={label} index={index} count={links.length} move={(to) =>
        change(({ content }) => moveItem(content.globals.navigation, index, to))} />
      <LinkControls props={props} select={(content) => content.globals.navigation[index]!} name="Navigation link" />
    </InspectorGroup>)}
  </InspectorGroup>
}

function FooterInspector(props: Props) {
  return <>
    <InspectorGroup label="Studio information" open>
      <Copy props={props} select={(content) => content.globals.footer} fields={[
        ['description', 'Studio description', 180, true], ['location', 'Location', 48], ['copyright', 'Footer credit', 100],
      ]} />
    </InspectorGroup>
    <InspectorGroup label="Footer navigation" open>
      {props.draft.content.globals.footer.groups.map(({ id, title, links }, index) => <InspectorGroup key={id} label={title}>
        <Copy props={props} select={(content) => content.globals.footer.groups[index]!} fields={[[ 'title', 'Group heading', 30 ]]} />
        {links.map(({ id: linkId, label }, position) => <InspectorGroup key={linkId} label={label}>
          <LinkControls props={props} select={(content) => content.globals.footer.groups[index]!.links[position]!}
            name="Footer link" locked={id === 'care'} />
        </InspectorGroup>)}
      </InspectorGroup>)}
    </InspectorGroup>
  </>
}

function CoverField({ spec, original, override, change }: {
  spec: MediaSlotSpecification; original: EditableImage; override: EditableImage | null; change(image: EditableImage | null, group?: string): void
}) {
  return <ImageField spec={spec} image={override ?? original} onChange={change}
    onClear={override ? () => change(null) : undefined}
    fallback={override ? 'Homepage override. The original cover remains available.' : 'Uses the original cover. Changes apply to the homepage card.'} />
}

const categoryOptions = collectionCards.filter(({ id }) => id !== 'commissions')
  .map(({ id, title: name, image }) => ({ id, name, thumbnail: localArtworkMedia(image).src, detail: 'Shop category' }))

function CategoriesInspector(props: Props) {
  const { draft, change } = props
  const cards = draft.content.collections.cards
  return <>
    <InspectorGroup label="Content" open>
      <Copy props={props} select={(content) => content.collections} fields={[
        ['eyebrow', 'Eyebrow', 48], ['heading', 'Heading', 65], ['emphasis', 'Emphasized word', 22], ['ending', 'Heading ending', 28],
      ]} />
    </InspectorGroup>
    <InspectorGroup label="Category and commission cards" open>
      <p>Choosing another category swaps its position with this card.</p>
      {cards.map((card, index) => <InspectorGroup key={card.id} label={card.title}>
        <MoveButtons label={card.title} index={index} count={cards.length} move={(to) =>
          change(({ content }) => moveItem(content.collections.cards, index, to))} />
        {card.id !== 'commissions' && <CatalogPicker label="Category" value={card.id} options={categoryOptions}
          onChange={(id) => change(({ content }) => {
            const list = content.collections.cards
            const other = list.findIndex((item) => item.id === id)
            const chosen = list[other]
            if (chosen && other !== index) [list[index], list[other]] = [chosen, list[index]!]
          })} />}
        <Copy props={props} select={(content) => content.collections.cards[index]!}
          fields={[[ 'title', 'Card title', 45 ], ['description', 'Card description', 145, true]]} />
        <LinkControls props={props} select={(content) => content.collections.cards[index]!} />
        <CoverField spec={homepageMedia.collections[0]} original={localArtworkMedia(card.image)} override={card.override}
          change={(image, group) => change(({ content }) => { content.collections.cards[index]!.override = image }, group)} />
      </InspectorGroup>)}
    </InspectorGroup>
  </>
}

const collectionOptions = collections.map(({ id, title, media, artworkIds, preview }) => ({
  id, name: title, thumbnail: media.src,
  detail: preview ? 'Editorial preview' : artworkIds.length ? artworkIds.length + ' linked artworks' : 'Collection',
}))

function FeaturedInspector(props: Props) {
  const { draft, change } = props
  const { slides } = draft.content.featured
  const ids = slides.map(({ collectionId }) => collectionId)
  const available = collectionOptions.filter(({ id }) => !ids.includes(id))
  return <InspectorGroup label="Featured collections" open>
    {slides.map((slide, index) => {
      const original = editorialSlides([{ ...slide, override: null }])[0]!
      return <InspectorGroup key={slide.collectionId} label={slide.title}>
        <MoveButtons label={slide.title} index={index} count={slides.length}
          move={(to) => change(({ content }) => moveItem(content.featured.slides, index, to))} />
        <CatalogPicker label="Collection" value={slide.collectionId} options={collectionOptions.filter(({ id }) => id === slide.collectionId || !ids.includes(id))}
          onChange={(id) => change(({ content }) => { if (id !== slide.collectionId) content.featured.slides[index] = featuredPresentation(id) })} />
        <Copy props={props} select={(content) => content.featured.slides[index]!} fields={[
          ['eyebrow', 'Eyebrow', 48], ['title', 'Collection title', 65], ['accent', 'Emphasized ending', 30, false, true],
          ['description', 'Description', 245, true],
        ]} />
        <LinkControls props={props} select={(content) => content.featured.slides[index]!} />
        <CoverField spec={homepageMedia.featured[0]}
          original={{ ...original.media, focalPoint: original.focalPoint }} override={slide.override}
          change={(image, group) => change(({ content }) => { content.featured.slides[index]!.override = image }, group)} />
        <button className="studio-small-button" type="button" disabled={slides.length <= 1}
          onClick={() => change(({ content }) => content.featured.slides.splice(index, 1))}>Remove featured collection</button>
      </InspectorGroup>
    })}
    {slides.length < homepageContent.featured.slides.length && <CatalogPicker label="Add collection" value=""
      options={available} onChange={(id) => change(({ content }) => content.featured.slides.push(featuredPresentation(id)))} />}
  </InspectorGroup>
}

function WorkshopInspector(props: Props) {
  const { draft, change } = props
  const { workshops } = draft.content.craftsmanship
  const picker = useContext(MediaPickerContext)
  return <>
    <InspectorGroup label="Content" open>
      <Copy props={props} select={(content) => content.craftsmanship}
        fields={[[ 'heading', 'Heading', 65 ], ['description', 'Introduction', 230, true]]} />
    </InspectorGroup>
    {workshops.map((workshop, workshopIndex) => <InspectorGroup label={workshop.title} key={workshop.id}>
      <Copy props={props} select={(content) => content.craftsmanship.workshops[workshopIndex]!}
        fields={[[ 'title', 'Workshop title', 44 ], ['description', 'Workshop description', 240, true]]} />
      <LinkControls props={props} select={(content) => content.craftsmanship.workshops[workshopIndex]!} />
      <InspectorGroup label="Carousel images" open>
        <ol className="studio-image-list">{workshop.images.map((image, index) => <li key={image.id}>
          <InspectorGroup label={'Image ' + (index + 1) + ' · ' + (localStudioMedia.find(({ src }) => src === image.src)?.label ?? 'Local image')} thumbnail={image.src} open={index === 0}>
          <ImageField spec={homepageMedia.craftsmanship[0]} image={image} title={'Image ' + (index + 1)} location={workshop.title}
            onChange={(next, group) => change(({ content }) => {
              content.craftsmanship.workshops[workshopIndex]!.images[index] = { ...next, id: image.id }
            }, group)} />
          </InspectorGroup>
          <div className="studio-image-actions">
            <MoveButtons label={'image ' + (index + 1)} index={index} count={workshop.images.length}
              move={(to) => change(({ content }) => moveItem(content.craftsmanship.workshops[workshopIndex]!.images, index, to))} />
            <button className="studio-small-button" type="button" disabled={workshop.images.length <= 1}
              onClick={() => change(({ content }) => content.craftsmanship.workshops[workshopIndex]!.images.splice(index, 1))}>
              Remove image {index + 1}
            </button>
          </div>
        </li>)}</ol>
        <p>Keep at least one image. Removing a reference leaves the original asset available.</p>
        {workshop.images.length < 12 && picker && <InspectorGroup label="Add image" open>
          <MediaGuidance spec={homepageMedia.craftsmanship[0]} />
          <button type="button" className="studio-small-button" onClick={() => picker({
            spec: homepageMedia.craftsmanship[0], location: workshop.title, field: 'New carousel image',
            confirm(asset, focalPoint) {
              const id = 'slide-' + crypto.randomUUID()
              change(({ content }) => content.craftsmanship.workshops[workshopIndex]!.images.push({
                id, src: mediaReference(asset), alt: asset.alt, focalPoint,
              }))
            },
          })}>Add carousel image</button>
        </InspectorGroup>}

      </InspectorGroup>
    </InspectorGroup>)}
  </>
}

function ClosingInspector({ section, ...props }: Props & { section: 'studio' | 'benefits' | 'newsletter' }) {
  if (section === 'studio') return <>
    <InspectorGroup label="Content" open>
      <Copy props={props} select={(content) => content.studio} fields={[
        ['eyebrow', 'Eyebrow', 48], ['leading', 'Heading opening', 30], ['emphasis', 'Emphasized text', 35],
        ['middle', 'Heading continuation', 35], ['ending', 'Heading ending', 28], ['description', 'Description', 285, true],
      ]} />
    </InspectorGroup>
    <InspectorGroup label="Buttons and links" open>
      <LinkControls props={props} select={(content) => content.studio} name="Studio link" />
    </InspectorGroup>
  </>
  if (section === 'newsletter') return <InspectorGroup label="Content" open>
    <Copy props={props} select={(content) => content.newsletter} fields={[
      ['heading', 'Heading opening', 45], ['emphasis', 'Emphasized text', 35], ['description', 'Description', 160, true],
      ['placeholder', 'Email field hint', 36], ['label', 'Subscribe button label', 24],
    ]} />
  </InspectorGroup>
  return <InspectorGroup label="Benefits" open>
    <Copy props={props} select={(content) => content.benefits} fields={[[ 'heading', 'Section heading', 48 ]]} />
    {props.draft.content.benefits.items.map(({ id, title }, index) => <InspectorGroup key={id} label={title}>
      <Copy props={props} select={(content) => content.benefits.items[index]!}
        fields={[[ 'title', 'Benefit title', 38 ], ['description', 'Benefit description', 150, true]]} />
    </InspectorGroup>)}
  </InspectorGroup>
}

const inspectors = {
  announcement: (props: Props) => <InspectorGroup label="Content" open>
    <Copy props={props} select={(content) => content.globals} fields={[[ 'announcement', 'Announcement text', 88 ]]} />
  </InspectorGroup>,
  header: HeaderInspector,
  hero: HeroInspector,
  collections: CategoriesInspector,
  featured: FeaturedInspector,
  craftsmanship: WorkshopInspector,
  studio: (props: Props) => <ClosingInspector {...props} section="studio" />,
  benefits: (props: Props) => <ClosingInspector {...props} section="benefits" />,
  newsletter: (props: Props) => <ClosingInspector {...props} section="newsletter" />,
  footer: FooterInspector,
} satisfies Record<HomepageSectionId, (props: Props) => React.ReactNode>

const contentKey = {
  hero: 'hero', collections: 'collections', featured: 'featured', craftsmanship: 'craftsmanship',
  studio: 'studio', benefits: 'benefits', newsletter: 'newsletter',
} as const

function resetContent(draft: HomepageDraft, section: HomepageSectionId) {
  const defaults = structuredClone(approvedDraft.content)
  switch (section) {
    case 'announcement':
      draft.content.globals.announcement = defaults.globals.announcement
      draft.content.globals.announcementVisible = defaults.globals.announcementVisible
      break
    case 'header': draft.content.globals.navigation = defaults.globals.navigation; break
    case 'footer': draft.content.globals.footer = defaults.globals.footer; break
    default: Object.assign(draft.content, { [contentKey[section]]: defaults[contentKey[section]] })
  }
  draft.sections = draft.sections.map((entry) => entry.id === section ? { ...entry, visible: true } : entry)
}

export function HomepageInspector({ section, ...props }: Props & { section: HomepageSectionId }) {
  const Inspector = inspectors[section]
  const { draft, change } = props
  const ordered = draft.sections.filter(({ id }) => flexibleSections.includes(id))
  const index = ordered.findIndex(({ id }) => id === section)
  const visible = homepageSectionVisible(draft, section)
  const entry = homepageSections.find(({ id }) => id === section)!
  return <>
    <Inspector {...props} />
    {!protectedSections.includes(section) && <InspectorGroup label="Visibility">
      <label className="studio-toggle"><input type="checkbox" checked={visible} onChange={(event) => {
        const checked = event.currentTarget.checked
        change((next) => {
          if (section === 'announcement') next.content.globals.announcementVisible = checked
          else next.sections = next.sections.map((item) => item.id === section ? { ...item, visible: checked } : item)
        })
      }} /> Show this section</label>
    </InspectorGroup>}
    {index >= 0 && <InspectorGroup label="Section order">
      <p>Move this section within the homepage gallery.</p>
      <MoveButtons label={entry.label} index={index} count={ordered.length} move={(to) => change((next) => {
        const movable = next.sections.filter(({ id }) => flexibleSections.includes(id))
        moveItem(movable, index, to)
        next.sections = next.sections.map((item) => flexibleSections.includes(item.id) ? movable.shift()! : item)
      })} />
    </InspectorGroup>}
    <button type="button" className="studio-small-button studio-section-reset" onClick={() => change((next) => resetContent(next, section))}>
      Restore approved section
    </button>
  </>
}
