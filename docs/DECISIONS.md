# Decision register

## Owner-approved direction

- The supplied desktop storefront and Admin Central mockups are approved A2.0 visual references. The pasted A2.0 brief supersedes the PDF’s earlier optional status.
- A2.0 establishes a desktop-first skeleton. Separate storefront and admin layouts share one application, domain layer and backend direction.
- ARTIsantos Studio uses an art-led boutique presentation, with initial USD fixtures, price upon request and sold original archival examples.

## Provisional technical decisions

- React Router data routes take asynchronous fixture-backed services. Build output and local development are verified separately.
- The demo session is opt-in, tab-scoped and limited to loopback Vite development. It ends on request or when the browser tab’s session ends.
- `/search` provides a destination for the header control pending A4. Category links use a query parameter pending catalog design.
- The five administrative department labels, route names, neutral placeholder media, exact token values, typography sizing and footer grouping are provisional.
- A2.1 uses a dedicated Pages build mode and keeps default builds rooted at `/`. Pages serves known routes through generated entry documents, with a custom 404 for unknown paths.
- The deployed Admin Central demonstration is a separate, read-only route group backed by fictional fixtures. The private technical reference, supplied mockups and capture history stay with the local checkpoint.

## Open business decisions

- Confirm the final names, scope and navigation of Catalog, Orders, Customers, Finance and Settings before A8. Confirm staff roles before real access is enabled.
- Approve the logo and final homepage assets. Confirm catalog fields, edition semantics, SKU conventions and archive rules before schema freeze.
- Decide guest checkout, payment provider, tax, shipping, returns, insurance, policy copy, contact details and production infrastructure before the relevant implementation gates.

## Deferred implementation

- A3 owns desktop homepage refinement. A4–A6 own dedicated catalog, artwork and editorial experiences.
- A7 owns Supabase schema, Auth, RLS and storage. A8–A10 own admin, commerce and account workflows.
- Production readiness, legal copy, deployment and A12 mobile web app features remain future milestones.
