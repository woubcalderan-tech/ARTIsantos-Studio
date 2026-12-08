import { useId, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ArtworkMedia } from '../../domain/types/studio'
import { Button, ButtonLink, Container, IconButton, Input } from '../ui/primitives'
import { homepageContent } from '../../data/fixtures/homepage'
import { ArtworkImage } from './ArtworkImage'

export interface HeroSlide {
  eyebrow: string
  title: string
  description: string
  media: ArtworkMedia
  to: string
}

export function HeroBanner({ slides }: { slides: readonly [HeroSlide, ...HeroSlide[]] }) {
  const [index, setIndex] = useState(0)
  const slide = slides[index] ?? slides[0]
  const step = (delta: number) => setIndex((current) => (current + slides.length + delta) % slides.length)
  return <section className="hero" aria-roledescription="carousel" aria-label="Featured collections">
    <ArtworkImage className="hero-image" {...slide.media} fetchPriority="high" />
    <Container className="hero-inner">
      <div className="hero-copy" aria-live="polite">
        <p className="eyebrow">{slide.eyebrow}</p><h1>{slide.title}</h1>
        <p className="hero-description">{slide.description}</p><ButtonLink to={slide.to}>Explore the collection</ButtonLink>
      </div>
    </Container>
    <IconButton className="hero-arrow hero-previous" aria-label="Previous slide" onClick={() => step(-1)}><ArrowLeft size={19} /></IconButton>
    <IconButton className="hero-arrow hero-next" aria-label="Next slide" onClick={() => step(1)}><ArrowRight size={19} /></IconButton>
    <div className="hero-dots">{slides.map(({ title }, slideIndex) =>
      <IconButton key={title} aria-label={'Show slide ' + (slideIndex + 1) + ', ' + title} aria-pressed={slideIndex === index} onClick={() => setIndex(slideIndex)} />
    )}</div>
  </section>
}

export function EditorialSection({ eyebrow, title, description, media, to, label, banner = false }: {
  eyebrow?: string; title: ReactNode; description: string; media: ArtworkMedia; to: string; label: string; banner?: boolean
}) {
  return <section className={banner ? 'editorial editorial-banner' : 'editorial editorial-split'}>
    <ArtworkImage {...media} loading="lazy" />
    <div className="editorial-copy">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2><p>{description}</p>
      {banner ? <ButtonLink to={to}>{label}</ButtonLink> : <Link className="editorial-link" to={to}>{label}<ArrowRight size={16} /></Link>}
    </div>
  </section>
}

export function NewsletterSection({ content = homepageContent.newsletter }: { content?: typeof homepageContent.newsletter } = {}) {
  const previewId = useId()
  const [attempted, setAttempted] = useState(false)

  return <section className="newsletter" aria-labelledby={previewId + '-title'}>
    <Container className="newsletter-inner">
      <div>
        <h2 id={previewId + '-title'}>{content.heading} <em>{content.emphasis}</em></h2>
        <p>{content.description}</p>
      </div>
      <form className="newsletter-fields" aria-describedby={previewId} onSubmit={(event) => {
        event.preventDefault()
        event.currentTarget.reset()
        setAttempted(true)
      }}>
        <div className="newsletter-controls">
          <Input type="email" required autoComplete="email" aria-label="Newsletter email address" aria-describedby={previewId}
            placeholder={content.placeholder} onInput={() => setAttempted(false)} />
          <Button type="submit">{content.label}</Button>
        </div>
        <p id={previewId} role="status">
          Newsletter subscriptions are unavailable in this preview.{attempted && ' The email field was cleared.'}
        </p>
      </form>
    </Container>
  </section>
}
