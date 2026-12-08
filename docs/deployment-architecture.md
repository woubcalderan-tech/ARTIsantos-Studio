# Independent deployment architecture

| Application | Entry | Vite configuration | Development | Production output |
| --- | --- | --- | --- | --- |
| Storefront | `index.html` and `src/main.tsx` | `vite.storefront.config.ts` | [127.0.0.1:5190](http://127.0.0.1:5190/) | `dist/storefront/` |
| Admin Central | `admin.entry.html` and `src/admin-main.tsx` | `vite.admin.config.ts` | [127.0.0.1:5191](http://127.0.0.1:5191/) | `dist/admin/` |
| GitHub Pages preview | Combined preview entry | `vite.config.ts` | `npm run dev` for the legacy combined fixture | `dist/pages/` |

```sh
npm ci
npm run dev:storefront
npm run dev:admin
npm run dev:all
npm run build:storefront
npm run build:admin
npm run build:all
npm run audit:packages
```

Run `dev:all` in place of the individual commands to launch both services. The independent servers bind to loopback. Admin root opens the existing access screen until a local demo session starts. The separate `/login` entry opens the same gate. Departments move to root-relative paths such as `/catalog` and Website Studio moves to `/website-studio/homepage` and `/website-studio/media`. Customer sign-in stays on the storefront. Requests to the former storefront `/admin` URL show the storefront’s not-found page. The existing combined Pages preview retains its legacy routes and public read-only demo.

Both builds use root-relative assets. Admin’s built HTML is emitted as `index.html`. Module checks run at build time for both packages. They reject administrative routes and feature code in the storefront, and exclude storefront pages, editor runtime and media service from the static admin build. React, shared UI, contracts and validation remain shared source modules.

## Development preview and persistence

Admin sends the editor draft to a storefront iframe. The sender and receiver require the exact configured loopback peer origin and the expected source window. The storefront validates the draft before rendering it. Production builds omit draft messaging. Draft edits stay in memory and are cleared when the editor reloads. Save Draft and Publish were already unavailable.

The admin dev server is the sole writer to the existing `.studio-media` directory. The storefront dev server can proxy only GET or HEAD for web derivatives and strips cookies and authorization headers from those requests. The Media Library API, upload, index, originals, variants and leases stay on the admin server. Public repository images remain the fallback source for published fixtures. Use one admin writer for a given media directory.

The shared service contracts can use one Supabase project when approved. The future storefront reads published content and media. Staff authorization and all privileged writes belong to the backend. Details and blockers are in [production readiness](production-readiness.md).

The A4.0 checkout already contained uncommitted Website Studio and Media Library work. The separation retains that implementation and used isolated fixture directories during browser and restart tests. SHA-256 comparison found all 89 existing files under the local media store and asset directories unchanged. A bounded retry handles transient Windows file locks during a new upload's atomic rename.

## Release branches

| Branch | Contents |
| --- | --- |
| `main` | Source, contracts, assets approved for source control, configuration, documentation and tests |
| `deploy-storefront` | Storefront artifact only, including root `index.html` and `.htaccess` |
| `deploy-admin` | Admin artifact only, including root `index.html`, `.htaccess` and `robots.txt` |

After explicit approval, run **Prepare Hostinger release** from `main` and choose one application. The build verifies both applications and tests the selected deployment mechanism. The publish job uses the selected GitHub environment and pushes only the selected static artifact. A failed build leaves the last release branch unchanged. Publishing uses ordinary Git ancestry and push semantics, so a conflicting update is rejected. Production branches have no triggering push workflow. The prior Pages workflow applies only to the existing preview.

Use independently approved release workflows for further production releases. See [Hostinger deployment](hostinger-deployment.md) for connection and rollback steps.

## Local verification

| Area | Result |
| --- | --- |
| Builds | Separate storefront and admin commands and the combined build passed. The storefront package contains 1,878,676 bytes, including 358,147 bytes of JavaScript. The admin package contains 571,133 bytes, including 338,195 bytes of JavaScript. |
| Checks | ESLint, strict TypeScript, 9 Vitest tests and the package audit passed. Each build checks its emitted module graph for cross-application code. |
| Chromium | The 18 development regressions passed across the full and focused reruns. Both independent-development tests, both static production tests and both local Pages tests passed. |
| Editor and media | Local cross-origin draft updates, the outline, uploads, web derivatives and public draft isolation passed. The restart test verified original bytes, optimized output, nested folders, favorites and active-reference protection. Save Draft and Publish remain unavailable. |
| Visual | Desktop and mobile homepage, shop, collections and admin dashboard captures were pixel-identical. The editor retained its layout and selected-section outline in visual review. Differences in its capture were confined to the embedded rendering. Local evidence is under `verification/a4.0/`. |
| Release workflow | Actionlint passed. The publishing script created and updated both branches on a temporary local Git remote and preserved the prior deployment on failure. |
| Hostinger | Package contents and static-server behavior passed locally. Live Apache rules, DNS, TLS, Hostinger delivery and GitHub production workflow execution await approved staging verification. |

The A4.0 GitHub checkpoint publishes source on `main` only. Pages preview publishing and Hostinger release-branch publishing each require manual dispatch from `main`.

### GitHub checkpoint verification

A fresh isolated checkout passed `npm ci`, lint, strict type checking, 9 Vitest tests, both production builds, the package audit, and the media restart test. The Chromium run passed 18 development regressions, 2 independent development tests, 2 static production tests, and 2 local Pages tests. Both workflows passed Actionlint. The generated-branch script passed against a disposable local Git repository.

The public source audit found no credential matches or duplicate media by hash. The tracked environment example contains blank placeholders. Private media storage, design references, screenshots, and generated outputs stay local. The next milestone is **S1.0 — Supabase Infrastructure Foundation**.
