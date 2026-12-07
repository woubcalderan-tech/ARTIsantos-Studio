# Decision register

## Owner-approved direction

- The supplied desktop storefront and Admin Central mockups are approved A2.0 visual references. The pasted A2.0 brief supersedes the PDF’s earlier optional status.
- A2.0 establishes a desktop-first skeleton. Separate storefront and admin layouts share one application, domain layer and backend direction.
- ARTIsantos Studio uses an art-led boutique presentation, with initial USD fixtures, price upon request and sold original archival examples.
- The owner supplied D02 — Immersive Gallery and the official logo for A3.1. PDF page 2 governs the desktop announcement, header, navigation and homepage hero. The supplied JPEG is the official logo asset. The A3.1 refinement samples govern the compact single-line header name and light editorial footer name.

- The A3.2 six-card mockup supersedes the category arrangement on PDF page 3. Five cards lead to merchandise categories and the Bespoke Commissions card leads to a studio inquiry. A3.2.1 takes card proportions from the three original top-row cards on PDF page 3 and applies them to the six-card grid.

- The A3.3 mockup supersedes the static Featured Collection treatment on PDF page 4. The full card advances as a unit, with previous and next as its only visible controls.

- The attached A3.4 mockup supersedes the static workshop cards on PDF page 5. Each workshop has an independent image carousel with two visible arrows.

- The supplied A3.5 mockup governs the homepage closing sequence. The Studio introduction, customer benefits and newsletter follow The Hands Behind the Work and lead into the existing footer. A3.5.1 removes the legacy New Arrivals block so The Collections directly follows the hero.

- The owner approved the desktop homepage through A3.5.1 on December 7, 2026. A3.6 publishes that approved implementation through the existing GitHub Pages workflow.

## Provisional technical decisions

- React Router data routes take asynchronous fixture-backed services. Build output and local development are verified separately.
- The demo session is opt-in, tab-scoped and limited to loopback Vite development. It ends on request or when the browser tab’s session ends.
- `/search` provides a destination for the header control pending A4. Category links use a query parameter pending catalog design.
- The five administrative department labels, route names, neutral placeholder media, exact token values, typography sizing and footer grouping are provisional.
- A2.1 uses a dedicated Pages build mode and keeps default builds rooted at `/`. Pages serves known routes through generated entry documents, with a custom 404 for unknown paths.
- The deployed Admin Central demonstration is a separate, read-only route group backed by fictional fixtures. The private technical reference, supplied mockups and capture history stay with the local checkpoint.
- A3.1 uses the existing marbled texture and a narrow crop of it until the standalone hero artwork is available. The page 2 mockup is a flattened image. Tablet and mobile layouts, the stronger left-side overlay and small icon treatment await visual review.

- The supplied JPEG has only a stacked lockup. Header and footer use the sample’s live serif studio name, and the original artwork remains preserved for icon use. Footer categories use the existing Shop query flow. Our process, Artwork care, Shipping and Returns use the existing Studio, FAQ and combined policy destinations pending dedicated content.

- A3.2 uses Shop's existing category query. Legacy sample records fall back to their variant kinds. Printed and limited-edition samples appear under Fine Art Prints, and original samples appear under Original Art. Unclassified media and empty merchandise categories await owner-supplied catalog data. Temporary material textures and the commission inquiry preview await review.

- A3.3 uses the existing collection detail routes and local fixtures. Organic Expressions and Timeless Patina are editorial previews. The three new entries have no verified artwork memberships, and their display images are reference or temporary assets.

- A3.4 links to the existing Studio route with a workshop query parameter and brief workshop-specific copy. The nine images are local reference or temporary assets pending owner-supplied workshop photographs. The separate Studio introduction remains in place.

- A3.5 preserves owner-supplied benefit copy for design review pending confirmation of packing, US shipping, card checkout, tracking and artwork care. Newsletter validation stays in the browser. A valid preview submission clears the field and reports unavailability without sending or persisting the address.

## Open business decisions

- Confirm the final names, scope and navigation of Catalog, Orders, Customers, Finance and Settings before A8. Confirm staff roles before real access is enabled.
- Provide or approve final homepage artwork and workshop photography. Confirm catalog fields, edition semantics, SKU conventions and archive rules before schema freeze.
- Decide guest checkout, payment provider, tax, shipping, returns, insurance, policy copy, contact details and production infrastructure before the relevant implementation gates.

## Deferred implementation

- A3 owns desktop homepage refinement. A4–A6 own dedicated catalog, artwork and editorial experiences.
- A7 owns Supabase schema, Auth, RLS and storage. A8–A10 own admin, commerce and account workflows.
- Production readiness, legal copy, deployment and A12 mobile web app features remain future milestones.
