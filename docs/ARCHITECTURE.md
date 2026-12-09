# Architecture

The Storefront and Admin Central have independent Vite entry points and React Router data routers. Shared UI primitives, domain contracts, and data adapters stay in one repository. Features own their composition, while router loaders translate route parameters into service calls. The combined development and GitHub Pages previews retain a separate compatibility entry point. See [deployment architecture](deployment-architecture.md).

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
supabase/              Local Supabase CLI configuration and migrations
docs/                  Architecture, decisions and A2.0 evidence
```

## Dependencies and data

Routes compose features and receive services at application startup. Page content consumes loader results. Contract implementations live in adapters and return domain objects. Catalog, collections, artwork detail and the archive share the same fictional fixture identities. Layout-only homepage metadata is feature-owned. Shared support routes use parameterized placeholders. Add dedicated feature folders when those pages need their own modules.

Money uses safe integer USD cents. Artwork publication, inventory and pricing are distinct. An original has at most one available unit across its original variants. A sold original can resolve by slug and appear in the archive. Inquiry pricing carries no amount. Catalog validation checks duplicate SKUs and artwork slugs, inventory, and positive integer fixed pricing.

## Access boundaries

Admin starts closed. In loopback development, users can opt into a tab-scoped demo through the access screen. The parent route gates the admin shell and the dashboard loader independently checks the session before requesting sample records. Build mode denies access even when a stale browser session marker exists. The fixture dashboard adapter is provided only in development. Customer routes have a distinct asynchronous account-service boundary. Its current implementation always returns an anonymous session.

S1.0 supplies a shared Supabase client and explicit environment selection for both applications. Local loopback development and the explicit Pages demo retain their fixtures. Independent hosted builds fail closed until production Auth and data adapters are implemented. Postgres row-level security must enforce customer ownership and staff permissions. Private storage needs explicit policies and authorized signed URLs as appropriate. Trusted server code must authorize privileged operations and create audit events. Use private server environments for elevated credentials and payment secrets. Public catalog adapters should expose approved records and media only. Frontend gating is a navigation boundary. Server-side authorization must enforce data access independently.

Order creation, stock reservations, webhook verification and idempotency, private inquiries, and fulfillment belong to later milestones. Both root-domain packages include an Apache SPA fallback. The runbook records the remaining Hostinger staging checks.

## Pages deployment

The Pages build uses the repository subpath as the Vite base and React Router basename. It emits the application HTML for each registered route and published or archived fixture slug. Unknown URLs use a custom 404 page that loads the client router and retains HTTP 404. The standard build uses a root base.

The Pages-only read-only demo reuses admin presentation and imports the fictional dashboard fixture directly. It does not use the admin service or session provider. The separate protected admin route group keeps its development-only session gate.

## Website Studio

The homepage template registers the approved sections in `src/features/homepage/registry.tsx`. Each registration defines an identifier, section type, render function, inspector metadata, selector and permitted layouts. The section list includes global announcement, navigation and footer entries for inspection. The storefront layout owns these shared elements, while the homepage registry composes the page-specific sections in their approved groups and order.

`src/domain/contracts/template-content.ts` defines reusable page and section definitions, editable field rules, media slot variants, ordered visibility and layout entries, versioned draft and published content, and an asynchronous persistence boundary. Homepage defaults live in `src/data/fixtures/homepage.ts` and use the existing workshop, collection, route and image fixtures. Workshop cards have distinct IDs and ordered image references with stable IDs, alt text and optional focal positions.

The public homepage consumes the approved fixture as its published revision. The editor has an in-memory draft and bounded undo/redo. The live preview loads the homepage in an iframe with explicit CSS viewport dimensions. Independent development uses separate loopback origins. The combined development preview uses a same-origin frame. Message handlers check the exact peer origin and sending window, and validate the draft payload before rendering it. Refreshing or leaving the homepage editor discards draft changes. Save Draft and Publish are disabled. The existing Pages demo stays read-only.

Future Supabase adapters can read the approved published revision separately from authenticated staff drafts. Use server-side authorization and validation for writes, version checks for concurrent saves, an atomic promotion step for publishing, and audit metadata for revision and actor. Credentials and privileged actions belong on trusted servers. Table design, RLS and storage policies await the backend milestone and owner approval.

### Website Studio section editing

A3.3 extends the registry-rendered preview to include draft global content in the real storefront layout. The app-level StorefrontLayout supplies published global defaults to public pages and passes validated draft content through the outlet only in the loopback editor frame. Shared header, announcement and footer contracts give the future Global Elements editor the same shape.

The inspector uses small reusable input, asset, link and ordering controls. The local media manifest exposes existing immutable assets. The homepage registry defines responsive slot specifications, while the inspector uses the actual file dimensions to warn about crop and resolution. The editor records validated snapshots in bounded undo history and groups text changes by field focus. The frame verifies the incoming draft independently against the same validation rules. Catalog, media and draft operations retain their separate responsibilities. Durable adapters must enforce trusted validation and authorization when implemented.

### Local media runtime

A3.4 adds a development-only media service implemented as Vite middleware. The service serializes filesystem mutations, keeps original files separate from optimized derivatives, and validates upload content with Sharp. Its metadata and assets persist in the ignored local store. The browser uses the same media service for management and contextual selection. The configured local path, validation limits, and recovery model are in [the Media Library report](WEBSITE-STUDIO-A3.4.md).
