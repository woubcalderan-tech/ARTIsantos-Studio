export const localStudioMedia = ([
  ['hero', 'Ivory and gold marbling'], ['hero-portrait', 'Ivory and gold marbling (portrait)'],
  ['categories/paper', 'Fine art paper'], ['categories/papier', 'Handmade paper'],
  ['categories/paint', 'Milk paint'], ['categories/wood', 'Restored wood'],
  ['featured/natural-forms', 'Natural Forms'], ['featured/organic-expressions', 'Organic Expressions'],
  ['workshops/resin-gold', 'Gold-veined resin'], ['workshops/paper-vessels', 'Paper vessels'],
  ['workshops/paint-sideboard', 'Painted sideboard'], ['workshops/paint-process', 'Paint process'],
  ['folds', 'Textured Calm'], ['gilded', 'Gilded Tide'], ['horizon', 'Coastal Light'],
  ['luminous', 'Luminous Path'], ['shore', 'Low Tide Study'], ['studio', 'Studio'],
  ['waters', 'Still Waters'],
] as const).map(([name, label]) => ({ src: 'images/' + name + '.webp', label }))

export const focalPositions = [
  ['', 'Approved position'], ['center', 'Center'], ['center top', 'Top'], ['center bottom', 'Bottom'],
  ['left center', 'Left'], ['right center', 'Right'], ['center 38%', 'Above center'],
  ['center 42%', 'Just above center'], ['56% center', 'Just right of center'],
] as const
