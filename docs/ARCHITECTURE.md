# Architecture

One Vite application mounts a React Router data router. The router groups the public site and Admin Central into separate shells. Shared UI primitives and CSS tokens sit below both shells. Features own their composition, while the router loaders translate route parameters into service calls.

```text
src/
  app/                 Router, layouts and session boundary
  components/          Shared UI, storefront and admin presentation
  features/            Homepage, catalog, support and admin routes
  domain/              Types, validation and asynchronous service contracts
  data/                Deterministic fixtures and fixture adapter
  lib/                 Money and date formatting
  styles/              Shared tokens and the two visual systems
public/images/         Neutral local WebP placeholders
tests/                 Vitest/RTL and Playwright suites
supabase/              Future integration notes
docs/                  Architecture, decisions and A2.0 evidence
```

## Dependencies and data

Routes compose features and receive services at application startup. Page content consumes loader results. Contract implementations live in adapters and return domain objects. Catalog, collections, artwork detail and the archive share the same fictional fixture identities. Layout-only homepage metadata is feature-owned. Shared support routes use parameterized placeholders. Add dedicated feature folders when those pages need their own modules.

Money uses safe integer USD cents. Artwork publication, inventory and pricing are distinct. An original has at most one available unit across its original variants. A sold original can resolve by slug and appear in the archive. Inquiry pricing carries no amount. Catalog validation checks duplicate SKUs and artwork slugs, inventory, and positive integer fixed pricing.

## Access boundaries

Admin starts closed. In loopback development, users can opt into a tab-scoped demo through the access screen. The parent route gates the admin shell and the dashboard loader independently checks the session before requesting sample records. Build mode denies access even when a stale browser session marker exists. The fixture dashboard adapter is provided only in development. Customer routes have a distinct asynchronous account-service boundary. Its current implementation always returns an anonymous session.

A7 will introduce Supabase Auth and replace the fixture services with adapters. Postgres row-level security must enforce customer ownership and staff permissions. Private storage needs explicit policies and authorized signed URLs as appropriate. Trusted server code must authorize privileged operations and create audit events. Use private server environments for elevated credentials and payment secrets. Public catalog adapters should expose approved records and media only. Frontend gating is a navigation boundary. Server-side authorization must enforce data access independently.

Order creation, stock reservations, webhook verification and idempotency, private inquiries, and fulfillment belong to later milestones. Vite development and preview provide SPA fallback for local routes. Hosting and its equivalent fallback are future deployment decisions.

## Pages deployment

The Pages build uses the repository subpath as the Vite base and React Router basename. It emits the application HTML for each registered route and published or archived fixture slug. Unknown URLs use a custom 404 page that loads the client router and retains HTTP 404. The standard build uses a root base.

The Pages-only read-only demo reuses admin presentation and imports the fictional dashboard fixture directly. It does not use the admin service or session provider. The separate protected admin route group keeps its development-only session gate.
