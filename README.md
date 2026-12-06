# ARTIsantos Studio

ARTIsantos Studio is a desktop-first application foundation for a premium handmade art boutique. It contains a public storefront and a separate Admin Central workspace.

## Local development

Use Node.js 22.22.2 or newer in the 22 series, 24.15.0 or newer in the 24 series, or 26+. The stack uses React, TypeScript, Vite, React Router, Lucide, self-hosted Fontsource fonts and ordinary CSS.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5180 --strictPort
```

Open [Storefront](http://127.0.0.1:5180/), [Shop](http://127.0.0.1:5180/shop), [Collections](http://127.0.0.1:5180/collections) or [Admin Central](http://127.0.0.1:5180/admin). Choose **Start development demo** to review Admin Central and **End demo session** in the sidebar to close it. This tab-scoped demonstration is available in Vite development on a loopback host. Build preview denies admin access.

## Checks and build

```sh
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:browser
```

Playwright manages the development server on port 5180 and the built preview on port 4180. Run the suite with both ports free. To serve the built output manually, run `npm run preview -- --host 127.0.0.1 --port 4180 --strictPort`.

## GitHub Pages preview

The [storefront preview](https://woubcalderan-tech.github.io/ARTIsantos-Studio/) includes a [read-only Admin Central demo](https://woubcalderan-tech.github.io/ARTIsantos-Studio/admin-demo/) with fictional records. The Pages workflow validates pushes to `main` and publishes the Pages build. Preview pages carry `noindex, nofollow`.

```sh
npm run build:pages
npm run test:pages
```

The Pages smoke tests use a local static server by default. Set `PAGES_URL` to a deployed base URL ending with a slash to test that deployment. Standard `npm run build` stays at the domain root for future hosting. A future root host needs an SPA fallback for direct app routes.

## Scope

A2.0 uses deterministic local fixtures, neutral placeholder media and read-only examples. Customer sign-in, favorites storage, checkout, order creation, payments, newsletter delivery and privileged admin workflows are deferred. The environment example documents future public Supabase settings. A2.0 needs no environment configuration.

See [architecture](docs/ARCHITECTURE.md), [route inventory](docs/ROUTES.md), [design system](docs/DESIGN-SYSTEM.md), [decisions](docs/DECISIONS.md), [milestones](docs/MILESTONES.md), [foundation verification](docs/A2.0-VERIFICATION.md) and [preview verification](docs/A2.1-VERIFICATION.md).
