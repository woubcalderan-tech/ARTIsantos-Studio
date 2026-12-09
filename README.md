# ARTIsantos Studio

The Storefront and Admin Central have independent builds and loopback development servers. See [deployment architecture](docs/deployment-architecture.md), [Hostinger setup](docs/hostinger-deployment.md), and [production prerequisites](docs/production-readiness.md).

ARTIsantos Studio is a desktop-first application foundation for a premium handmade art boutique. It contains a public storefront and a separate Admin Central workspace.

## Local development

Use Node.js 22.22.2 or newer in the 22 series, 24.15.0 or newer in the 24 series, or 26+. The stack uses React, TypeScript, Vite, React Router, Lucide, self-hosted Fontsource fonts and ordinary CSS.

```sh
npm ci
npm run dev:all
```

Open [Storefront](http://127.0.0.1:5190/), [Shop](http://127.0.0.1:5190/shop), [Collections](http://127.0.0.1:5190/collections) or [Admin Central](http://127.0.0.1:5191/). Choose **Start development demo** in Admin Central. The working draft stays in the local editor tab. To launch just one application, run `npm run dev:storefront` or `npm run dev:admin`.

## Checks and build

```sh
npm run lint
npm run typecheck
npm run test
npm run build:all
npm run audit:packages
npx playwright install chromium
npm run test:browser
```

Playwright starts the combined fixture on 5180, the two independent dev apps on 5190 and 5191, and the static packages on 4180 and 4181. Run the suite with those ports free. The individual builds write to `dist/storefront/` and `dist/admin/`.

## GitHub Pages preview

The [storefront preview](https://woubcalderan-tech.github.io/ARTIsantos-Studio/) includes a [read-only Admin Central demo](https://woubcalderan-tech.github.io/ARTIsantos-Studio/admin-demo/) with fictional records. The Pages workflow validates and publishes only when manually dispatched from `main`. Preview pages carry `noindex, nofollow`.

```sh
npm run build:pages
npm run test:pages
```

The Pages smoke tests use `dist/pages/` and a local static server by default. Set `PAGES_URL` to a deployed base URL ending with a slash to test that deployment.

## Scope

Local Vite development uses deterministic fixtures, neutral placeholder media and read-only examples. Customer sign-in, favorites storage, checkout, order creation, payments, newsletter delivery and privileged admin workflows are deferred. S1.0 adds optional local Supabase configuration and explicit hosted environments. See the [Supabase environment setup](supabase/README.md) and [verification report](docs/S1.0-VERIFICATION.md).

See [architecture](docs/ARCHITECTURE.md), [route inventory](docs/ROUTES.md), [design system](docs/DESIGN-SYSTEM.md), [decisions](docs/DECISIONS.md), [milestones](docs/MILESTONES.md), [foundation verification](docs/A2.0-VERIFICATION.md) and [preview verification](docs/A2.1-VERIFICATION.md).
