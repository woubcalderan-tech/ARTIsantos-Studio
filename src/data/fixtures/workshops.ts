import type { TemplateMediaReference } from '../../domain/contracts/template-content'
import { localArtworkMedia } from '../../lib/artwork-media.ts'

function photo(name: string, alt: string, focalPoint?: string): TemplateMediaReference {
  return { id: name, ...localArtworkMedia(name), alt, focalPoint }
}

export const workshops = [
  {
    id: 'resin-studio',
    title: 'The Resin Studio',
    description: 'Poured layer by layer and left to cure slowly, so pigment and gold leaf settle into currents no two pieces share.',
    label: 'EXPLORE THE STUDIO',
    images: [
      photo('workshops/resin-gold', 'Warm ivory resin composition traced with delicate gold veins'),
      photo('featured/natural-forms', 'Close-up of translucent resin layers and irregular veins of gold', 'center 42%'),
      photo('luminous', 'Warm resin-like layers forming flowing bands of light and amber'),
    ],
  },
  {
    id: 'paper-workshop',
    title: 'The Paper Workshop',
    description: 'Sculptural papier-mâché built by hand from paper and natural pigments — lightweight forms with an unexpected warmth.',
    label: 'EXPLORE THE WORKSHOP',
    images: [
      photo('workshops/paper-vessels', 'Three warm ivory papier-mâché vessels with irregular hand-shaped surfaces'),
      photo('categories/papier', 'Close-up of rough handmade paper fibers and a lightly ridged ivory surface'),
      photo('featured/organic-expressions', 'Ivory papier-mâché sculpture with broad organic folds', 'center 38%'),
    ],
  },
  {
    id: 'paint-atelier',
    title: 'The Paint Atelier',
    description: 'Layered milk paint on restored wood, applied by hand so an organic patina deepens beautifully over time.',
    label: 'EXPLORE THE ATELIER',
    images: [
      photo('categories/wood', 'Aged cream-painted boards showing pale wood grain and narrow seams'),
      photo('workshops/paint-sideboard', 'Cream milk-painted sideboard with gently worn edges and a small bronze pull'),
      photo('workshops/paint-process', 'Brush spreading pale milk paint across a piece of aged wood'),
    ],
  },
] as const
