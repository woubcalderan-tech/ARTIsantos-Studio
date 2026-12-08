# Website Studio A3.1–A3.2 verification

The approved checkpoint is commit `62ed48e`. The mockup guides the editor chrome. The public homepage and the iframe render the existing approved components and assets.

## Responsive media specifications

Ratios below are recommendations derived from CSS and measured image containers. The crop guidance describes the approved design behavior or a permitted focal adjustment for later editors. The recommended source pixel sizes are provisional. A fluid crop can differ from the source ratio.

| Slot | Measurements at 1440 / 768 / 390 px viewport widths | Source recommendations |
| --- | --- | --- |
| Hero background | 1440 × 784 / 768 × 520 / 390 × 540 | Desktop 24:13 at 1920 × 1040, centered. The current portrait source applies at 780 px and below. Use 13:18 at 780 × 1080 and account for the shallower tablet crop. |
| Collection card | 329 × 366 / 322 × 358 / 350 × 350 | 9:10 at 900 × 1000 above 560 px. Square at 800 × 800 at 560 px and below. |
| Featured collection slide | 717 × 620 / 387 × 431 / 350 × 226 | Wide desktop 7:6 at 1400 × 1200, tablet split layout 9:10 at 900 × 1000, stacked mobile 14:9 at 1120 × 720. |
| Workshop slide | 303 × 227 / 315 × 236 / 328 × 246 | 4:3 at 1200 × 900 across viewports. |

Each carousel maintains its own position and controls. The media inspector displays metadata for applicable sections. Replacing assets and changing focal points are future controls.

## Storefront comparison

Full-page Chromium PNGs before and after matched by SHA-256 at 1440 × 900, 768 × 1024 and 390 × 844. Each capture used reduced motion and waited for document fonts and image decoding. Local evidence is under `verification/website-studio/`, including the desktop and mobile-preview editor captures.

## Review

Open `http://127.0.0.1:5173/admin/website-studio/homepage`, start the development demo, and select Hero. Change the headline, description or primary button label to preview the draft. The additional actions menu restores the approved values. Shared elements, visibility, ordering and layout are available for inspection. Full editing, persistence, publishing and the six future workspaces remain outside this milestone.

## File inventory

| Change | Files |
| --- | --- |
| Added editor and route definitions | `src/features/website-studio/HomepageEditor.tsx`, `HomepagePreview.tsx`, `navigation.ts`, and `src/styles/website-studio.css` |
| Added template contracts, registry and defaults | `src/domain/contracts/template-content.ts`, `src/features/homepage/registry.tsx`, and `src/data/fixtures/homepage.ts` |
| Updated app integration | `src/app/router/paths.ts`, `router.tsx`, `src/app/layouts/AdminLayout.tsx`, `src/components/admin/navigation.tsx`, `src/main.tsx`, and `build/pages.ts` |
| Updated homepage consumers | `src/features/homepage/Homepage.tsx`, `HomepageCollections.tsx`, `HomepageClosing.tsx`, `CraftsmanshipSection.tsx`, `src/components/storefront/editorial.tsx`, `navigation.tsx`, `WorkshopImageCarousel.tsx`, and `src/data/fixtures/workshops.ts` |
| Updated browser coverage | `tests/browser/development.spec.ts`, `production.spec.ts`, and `pages.spec.ts` |
| Updated documentation and local evidence handling | `docs/ARCHITECTURE.md`, `ROUTES.md`, `DECISIONS.md`, `MILESTONES.md`, this report, and `.gitignore` |

## Checks completed

- Lint and strict TypeScript passed. All 7 unit and component tests passed.
- The standard production build and all 15 development and production Chromium browser tests passed.
- The Website Studio browser test verified changed Hero text, rejection of blank text, undo, redo, restore, selection synchronization, scrolling, device viewport widths, preview navigation containment, independent carousel interaction and draft isolation.
- A local smoke check verified the redirect, all six future destinations, and independent scroll containers in the compact editor. The editor displays at desktop, laptop and 390 px workspace widths.
- The storefront and Website Studio loopback links both returned HTTP 200.
- The Pages build and both local Pages browser tests passed after excluding Website Studio from static generation. The editor URL and its read-only demo counterpart both returned HTTP 404 in the Pages build.
- Vite initially declined to start the Playwright dev server while the local capture server was running. Stopping the capture server resolved the conflict. The review server was restarted after the Chromium run.
