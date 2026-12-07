import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ArtworkMedia } from '../../domain/types/studio'
import { ButtonLink, IconButton } from '../ui/primitives'
import { ArtworkImage } from './ArtworkImage'

export interface EditorialSlide {
  id: string
  title: string
  accent?: string
  eyebrow: string
  description: string
  media: ArtworkMedia
  label: string
  to: string
  focalPoint?: string
  preview?: boolean
}

export function EditorialCarousel({ slides }: { slides: readonly EditorialSlide[] }) {
  const [index, setIndex] = useState(0)
  const previous = useRef<HTMLButtonElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null)
  const suppressClick = useRef(false)
  const viewportId = useId()
  const active = slides[index] ?? slides[0]
  if (!active) return null

  function step(delta: number) {
    setIndex((current) => (current + delta + slides.length) % slides.length)
  }

  function handleKey(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const forward = event.key === 'ArrowRight'
    if (event.target instanceof HTMLAnchorElement) (forward ? next : previous).current?.focus()
    step(forward ? 1 : -1)
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    suppressClick.current = false
    if (event.pointerType !== 'touch' || !event.isPrimary) return
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    gesture.current = null
    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.35) return
    suppressClick.current = true
    step(deltaX < 0 ? 1 : -1)
  }

  return <section className="container featured-carousel" aria-label="Featured collection"
    aria-roledescription="carousel" onKeyDown={handleKey}>
    <IconButton ref={previous} className="featured-arrow featured-previous"
      aria-label="Previous featured collection" aria-controls={viewportId} onClick={() => step(-1)}>
      <ChevronLeft size={21} aria-hidden="true" />
    </IconButton>
    <div className="featured-viewport" id={viewportId}
      onPointerDown={startSwipe} onPointerUp={finishSwipe}
      onPointerCancel={() => { gesture.current = null }}
      onClickCapture={(event) => {
        if (!suppressClick.current || event.detail === 0) return
        suppressClick.current = false
        event.preventDefault()
        event.stopPropagation()
      }}>
      {slides.map((slide) => {
        const visible = slide.id === active.id
        const accent = slide.accent
        const accented = accent && slide.title.endsWith(accent)
        return <article key={slide.id} className="featured-slide" data-active={visible}
          role="group" aria-roledescription="slide" aria-label={slide.title} aria-hidden={!visible} inert={!visible}>
          <div className="featured-art">
            <ArtworkImage {...slide.media} loading="lazy" decoding="async"
              style={{ objectPosition: slide.focalPoint }} />
          </div>
          <div className="featured-copy">
            <p className="eyebrow">{slide.eyebrow}</p>
            <h2>{accented ? <>{slide.title.slice(0, -accent.length)}<em>{accent}</em></> : slide.title}</h2>
            <p className="featured-description">{slide.description}</p>
            <ButtonLink className="featured-cta" to={slide.to}>{slide.label}</ButtonLink>
          </div>
        </article>
      })}
    </div>
    <IconButton ref={next} className="featured-arrow featured-next"
      aria-label="Next featured collection" aria-controls={viewportId} onClick={() => step(1)}>
      <ChevronRight size={21} aria-hidden="true" />
    </IconButton>
    <span className="featured-status" role="status" aria-atomic="true">{active.title}{active.preview && ' (collection preview)'}</span>
  </section>
}
