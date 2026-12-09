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

## Website Studio workstream

This workstream uses the A3.1 and A3.2 labels from the Website Studio brief. The earlier homepage visual milestones above remain part of the approved storefront record.

- **Website Studio A3.1** integrates the local editor shell and future template destinations into Admin Central.
- **Website Studio A3.2** registers the approved homepage, separates draft preview from public published content, and demonstrates three Hero text controls.
- **Website Studio A3.3 backlog** requires explicit approval before work starts. Extend the section-specific inspector, including independent workshop image selection, ordering and positioning. Show the recommended aspect ratio prominently above each image selection or upload area and show recommended pixel dimensions alongside it. Apply the same pattern to homepage, collection, category, product and future media slots. Support distinct responsive recommendations and use approved component measurements. Media uploads, crop tools, optimization, publication, and backend integration require their respective implementation scope and approvals.

Website Studio A3.3 extends the approved workspace with contextual editing, local media selection and validation, protected ordering and reversible in-memory drafts. See [the section inventory](WEBSITE-STUDIO-A3.3.md) and [the media specification](WEBSITE-STUDIO-MEDIA.md). A3.4 remains awaiting explicit owner approval and covers permanent media integration.

Website Studio A3.4 adds the local persistent Media Library and integrates it with the approved homepage editor. The [technical report](WEBSITE-STUDIO-A3.4.md) documents storage, image processing, usage protection and the production boundary. A3.5 requires explicit approval before work starts.

## A4.0 independent application checkpoint

The Storefront and Admin Central build separately from shared source. The approved storefront, local Website Studio, Homepage Editor, and Media Library are retained. The [deployment architecture](deployment-architecture.md) records the packages and verification. Both publishing workflows require separate manual dispatch.

**S1.0 — Supabase Infrastructure Foundation** establishes the shared client, environment boundaries and local migration tooling. See the [S1.0 verification report](S1.0-VERIFICATION.md) and [production readiness](production-readiness.md).

**S1.1 — Staff Authentication and Authorization** prepares staging-only staff sign-in and database authorization. Hosted migration application and live verification require owner approval. See the [S1.1 verification report](S1.1-VERIFICATION.md).
