# Milestones

| Milestone | Scope |
| --- | --- |
| A1 | Concept and planning |
| A1.5 | Foundation design and references |
| A2 | Application foundation |
| A2.1 | Verified online development preview |
| A3 | Homepage |
| A3.1 | Immersive Gallery storefront foundation, official logo, header and homepage hero |
| A3.2 | The Collections homepage grid, Shop category navigation and commission inquiry entry |
| A3.3 | Full-card Featured Collection carousel and local collection destinations |
| A3.4 | The Hands Behind the Work and three independent workshop image carousels |
| A3.5 | Studio introduction, customer benefits and newsletter preview |
| A3.6 | Owner-approved desktop homepage and GitHub publication checkpoint |
| A4 | Shop and collections |
| A5 | Artwork experience |
| A6 | Editorial and supporting pages |
| A7 | Supabase backend |
| A8 | Admin Central departments |
| A9 | Commerce engine |
| A10 | Customer experience |
| A11 | Desktop validation |
| A12 | Mobile web app |
| A13 | Production launch |

Individual pages move through design, implementation, verification and owner approval. A2.0 ends at the local checkpoint. A3 begins with a separate assignment.

## A3.6 desktop homepage approval

The owner approved the completed Immersive Gallery desktop homepage on December 7, 2026. The approved checkpoint includes A3.1 through A3.5.1, including the header and footer refinements, the 9:10 category cards, the proportionally reduced workshop section, and removal of the legacy New Arrivals block.

The approved order is announcement, header and navigation, hero, six-card Collections, Featured Collection, The Hands Behind the Work, The Studio introduction, customer benefits, Stay in the Art Loop, and footer.

### Remaining work

- Redesign the Shop and Collections interior pages and individual collection and product pages.
- Build the public Journal, individual Journal entry pages, and the Studio Manager Journal editor.
- Complete the final mobile and tablet design refinements.
- Integrate Supabase and production ecommerce, including authentication, payments, fulfillment and order tracking.
- Connect the newsletter to an approved subscription service.
- Replace temporary artwork and workshop imagery with approved studio assets.

### Pre-push verification

Lint, strict TypeScript, all 7 unit tests, all 14 Chromium regression tests, both local Pages compatibility tests, and both production builds passed. The homepage order regression verified direct adjacency between the hero and Collections and confirmed removal of New Arrivals. A local smoke check verified all 12 distinct footer destinations and matched all six served brand images to the repository assets by SHA-256. The staged audit found no credentials, environment files, private design references, screenshots, or absolute machine paths. The existing Pages workflow remains responsible for publishing and verifying the public preview.
