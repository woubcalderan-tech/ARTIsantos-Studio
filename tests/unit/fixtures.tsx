import { HeroBanner } from '../../src/components/storefront/editorial'

export function HelloSlides() {
  return <HeroBanner slides={[
    { title: 'First slide', eyebrow: 'Fixture', description: 'First sample', to: '/', media: { src: '/image.webp', alt: '' } },
    { title: 'Second slide', eyebrow: 'Fixture', description: 'Second sample', to: '/', media: { src: '/image.webp', alt: '' } },
  ]} />
}
