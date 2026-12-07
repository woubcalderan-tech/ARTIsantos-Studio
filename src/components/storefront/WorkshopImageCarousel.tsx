import { useId, useRef, useState, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ArtworkMedia } from '../../domain/types/studio'
import { IconButton } from '../ui/primitives'
import { ArtworkImage } from './ArtworkImage'

type WorkshopImage = ArtworkMedia & { focalPoint?: string }

export function WorkshopImageCarousel({ title, images }: {
  title: string; images: readonly [WorkshopImage, ...WorkshopImage[]]
}) {
  const [index, setIndex] = useState(0)
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null)
  const viewportId = useId()
  const active = images[index] ?? images[0]

  function step(delta: number) {
    setIndex((current) => (current + images.length + delta) % images.length)
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch' && event.isPrimary) {
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    }
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    gesture.current = null
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) >= 48 && Math.abs(dx) >= Math.abs(dy) * 1.35) step(dx < 0 ? 1 : -1)
  }

  return <div className="workshop-media" role="group" aria-roledescription="carousel" aria-label={title + ' images'}
    onKeyDown={(event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      step(event.key === 'ArrowLeft' ? -1 : 1)
    }}>
    <div className="workshop-viewport" id={viewportId}
      onPointerDown={startSwipe} onPointerUp={finishSwipe}
      onPointerCancel={() => { gesture.current = null }}>
      {images.map(({ focalPoint, ...image }) =>
        <ArtworkImage key={image.src} {...image} loading="lazy" decoding="async"
          data-active={image.src === active.src} aria-hidden={image.src !== active.src}
          style={{ objectPosition: focalPoint }} />,
      )}
    </div>
    <IconButton className="workshop-arrow workshop-previous" aria-label={'Previous image in ' + title}
      aria-controls={viewportId} onClick={() => step(-1)}><ChevronLeft size={21} aria-hidden="true" /></IconButton>
    <IconButton className="workshop-arrow workshop-next" aria-label={'Next image in ' + title}
      aria-controls={viewportId} onClick={() => step(1)}><ChevronRight size={21} aria-hidden="true" /></IconButton>
    <span className="workshop-status" role="status" aria-atomic="true">{active.alt}</span>
  </div>
}
