import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ArtworkMedia } from '../../domain/types/studio'
import { Button, ButtonLink, Container, IconButton, Input } from '../ui/primitives'
import { ArtworkImage } from './ArtworkImage'

export function SectionHeading({ children }: { children: ReactNode }) {
  return <h2 className="section-heading">{children}</h2>
}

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

export function NewsletterSection() {
  return <section className="newsletter"><Container className="newsletter-inner">
    <div><h2>Join Our <em>Collection</em></h2><p>Be the first to see new artwork, special releases and studio news.</p></div>
    <div className="newsletter-fields">
      <div className="newsletter-controls"><Input type="email" aria-label="Newsletter email address" placeholder="Enter your email address" disabled /><Button disabled>Subscribe</Button></div>
      <p>Newsletter subscriptions are unavailable in this preview.</p>
    </div>
  </Container></section>
}
