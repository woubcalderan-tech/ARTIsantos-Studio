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

- For the A4.0 GitHub source checkpoint, both Pages preview and Hostinger release publishing require manual dispatch from `main`. The public preview can stay on its currently deployed revision while the source moves forward.

## Open business decisions

- Confirm the final names, scope and navigation of Catalog, Orders, Customers, Finance and Settings before A8. Confirm staff roles before real access is enabled.
- Provide or approve final homepage artwork and workshop photography. Confirm catalog fields, edition semantics, SKU conventions and archive rules before schema freeze.
- Decide guest checkout, payment provider, tax, shipping, returns, insurance, policy copy, contact details and production infrastructure before the relevant implementation gates.

## Deferred implementation

- A3 owns desktop homepage refinement. A4–A6 own dedicated catalog, artwork and editorial experiences.
- A7 owns Supabase schema, Auth, RLS and storage. A8–A10 own admin, commerce and account workflows.
- Production readiness, legal copy, deployment and A12 mobile web app features remain future milestones.

### Website Studio A3.1–A3.2

The owner supplied the Website Studio editor mockup as the administrative design reference. The approved December 7 storefront implementation remains the visual reference for public and iframe rendering.

- Provisional implementation uses a local in-memory draft scoped to the editor visit and a fixture-backed published revision. The proof of concept is limited to the Hero headline, description and primary button label.
- Preview widths are 1440, 768 and 390 CSS pixels. Desktop preview height adapts to available workspace with a 900 px minimum. Tablet and mobile use 1024 and 844 px heights.
- Slot-specific media recommendations derive from the approved CSS containers. Specifications model responsive variations and crop guidance. Final resolutions, validation rules and any asset changes await review in A3.3.

### Website Studio A3.3

The approved A3.1–A3.2 editor and homepage are the implementation baselines. A3.3 adds reversible section-specific customization within the existing components. Announcement content and visibility, main navigation, and footer copy use a shared storefront global contract. Catalog collection IDs resolve against existing fixtures. Homepage cover overrides are separate from original media.

The configurable gallery order is limited to The Collections, Featured Collection and The Hands Behind the Work. Existing structural positions remain fixed. File selection uses the current repository inventory. The media ratios, recommended resolutions and validation thresholds are documented as local implementation choices in the Website Studio media specification. Durable drafts, storage and publishing await the later milestones.

### Website Studio A3.4

The local Media Library uses the development Admin Central boundary and the approved four-area workspace mockup. The indexed filesystem adapter, Sharp processing, responsive width targets, and expiring draft-reference leases are implementation choices for the current loopback runtime. They do not approve a production storage provider or change the approved storefront design. The original repository paths remain canonical for legacy published references.

### S1.0 Supabase foundation

- The owner approved using `artisantos-studio-staging` in `us-west-1` and authorized local implementation, connectivity verification and a local checkpoint.
- The separate environment selector, loopback fixture boundary, unavailable storefront state for hosted packages, and empty migration directory are implementation decisions. The existing Pages build remains an explicit fixture demo. Production project selection and all hosted schema changes require separate approval.

### S1.1 staff authentication

- The owner approved staging-only staff authentication and local preparation of the authorization migration. Hosted migration application and staff account provisioning each require explicit approval.
- One role per staff member, a private permission map, a caller-scoped session-aware RPC, and tab-scoped Supabase session storage are staging implementation decisions. The production permission matrix, MFA and recovery remain subject to owner review.
