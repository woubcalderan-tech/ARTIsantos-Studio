# Website Studio A3.3 homepage customization

The December 7 storefront and the approved A3.1–A3.2 editor are the baselines. The public homepage uses the published defaults. The editor provides reversible in-memory changes through the existing same-origin iframe and validates the draft in both the editor and the preview.

## Section inventory

| Approved section | Editable in the draft | Protected |
| --- | --- | --- |
| Announcement | Message and visibility through the shared global contract | Header placement and styling |
| Header and navigation | Names, internal destinations, and order of existing main navigation links | Header position, text wordmark, centered brand treatment, navigation structure, utility links |
| Hero | Eyebrow, headline and its existing emphasis, description, both button labels and destinations, desktop and tablet/mobile images, alt text, focal positions, visibility | Layout, two existing buttons, typography, responsive picture breakpoint |
| The Collections | Eyebrow, heading parts, the existing category assignments by slot swap, all six card titles, descriptions, order, labels, destinations and cover overrides, alt text, focal positions, visibility | Six-card grid and proportions, commission card identity, original category media |
| Featured Collection | Search and selection of collection records by ID, up to three unique slides, order, labels, destinations, editorial copy, headline emphasis, cover overrides, alt text, focal positions, visibility | Catalog records and original covers, at least one slide, existing illustration layout and two arrows |
| The Hands Behind the Work | Heading, introduction, independent workshop titles, descriptions, button labels and links, per-slide image reference, alt text, focal position, add, replace, remove and reorder, visibility | Three workshop identities, independent arrow controls, vertical card layout, at least one image per workshop |
| The Studio introduction | Eyebrow, headline parts, description, link label and destination, visibility | Typography, layout, existing link treatment |
| Customer benefits | Section heading and each existing benefit title and description, visibility | Three icons, benefit identity and order, strip layout |
| Stay in the Art Loop | Heading parts, description, input hint and subscribe label, visibility | Email validation, honest subscription preview, closing position and form behavior |
| Footer | Studio description, location, credit, existing navigation titles and labels, Shop and About destinations | Footer position, wordmark and group structure, Customer Care destinations |

The approved homepage has no product grid or standalone featured-artwork selection. The homepage uses catalog-backed collection IDs and existing category identities. The collection covers can use local artwork images. Prices, stock, availability and collection membership remain in the catalog. There are no header or footer bitmap, social or contact-detail fields in the approved layout. The existing contact and policy links retain their current structure.

## Order, validation and draft behavior

Only The Collections, Featured Collection and The Hands Behind the Work can trade positions, within their existing gallery sequence before the closing sections. The hero stays at the top of homepage content, the closing sequence stays together, and shared header and footer cannot be moved or hidden. All other homepage sections plus the announcement can be hidden individually. Category positions can exchange existing categories without producing duplicates or deleting the commission slot. Collection slides are unique and capped at three. Workshops support one to twelve references per card. Ordering uses accessible up and down buttons.

The inspector uses reusable text, link, media, catalog selection, collapse and ordering controls. Text edits in one focus session share one undo step. Invalid inputs display a local message and preserve the last valid preview value. Blur discards an invalid input buffer. There is no silent truncation. Internal link selection is restricted to known storefront routes and fixture slugs. The preview also validates section IDs, layout values, media sources, focal positions, ordering, identifiers and protected footer links.

A section restore resets only its editable content and visibility. The order restore preserves section content and visibility. Toolbar restore resets the complete draft. All restores participate in undo. Drafts stay available while switching sections and devices and clear when leaving the editor. Save Draft and Publish remain disabled. A3.4 covers the permanent media service and upload workflow. See [Website Studio media specifications](WEBSITE-STUDIO-MEDIA.md).

## Files created

- `src/data/fixtures/storefront-globals.ts` and `studio-media.ts` hold the approved shared defaults and local media manifest.
- `src/features/homepage/validate-draft.ts` validates draft references and configuration.
- `src/features/website-studio/HomepageInspector.tsx`, `inspector-fields.tsx` and `draft-history.ts` implement section editors, reusable inputs and grouped history.
- `tests/unit/homepage-draft.test.ts` covers draft validation and grouped history. This report and `docs/WEBSITE-STUDIO-MEDIA.md` record the section and media inventories.

## Files updated

- Homepage render and content integration changed in `src/data/fixtures/homepage.ts`, `src/domain/contracts/template-content.ts`, and `src/features/homepage/{registry.tsx,Homepage.tsx,HomepageCollections.tsx,CraftsmanshipSection.tsx}`.
- Shared storefront support changed in `src/app/{layouts/StorefrontLayout.tsx,router/router.tsx}`, `src/components/storefront/{navigation.tsx,gallery.tsx,WorkshopImageCarousel.tsx}`, and `src/styles/storefront.css`.
- The existing editor integration changed in `src/features/website-studio/{HomepageEditor.tsx,HomepagePreview.tsx}` and `src/styles/website-studio.css`.
- Browser coverage changed in `tests/browser/development.spec.ts`. The architecture, decision log, and milestone records were extended.

## Local review and evidence

Open `http://127.0.0.1:5173/admin/website-studio/homepage` and start the development demo. The storefront is available at `http://127.0.0.1:5173/`. Collectively, the local screenshots under `verification/website-studio/a3.3/` show the Hero inspector and three preview devices, separate collection and category selection, artwork used as a collection cover, the three independent workshop inspectors, and the gallery visibility and order controls.

Matching full-page storefront captures before and after were byte-identical by SHA-256 at 1440 × 900, 768 × 1024 and 390 × 844. The Chromium capture waited for fonts and decoded media. The responsive browser scenario additionally exercised long draft Hero copy at all three sizes. A compact-width check found all 227 inspector inputs/selects/text areas labelled across the ten sections, with no page-wide overflow at 390 px. All 19 locally selectable WebP assets decoded with natural dimensions available.

## Verification results

- Strict TypeScript, lint, 9 unit and component tests, the standard production build, and all 18 Chromium development and production browser tests passed.
- The Pages build and both local Pages compatibility tests passed. Website Studio stayed local, with no generated editor entry in the Pages output.
- The final responsive Hero guidance also passed a separate focused Chromium run. The draft preview retained long text, device-specific images, alt text and positioning through viewport changes.
- Browser tests verified all three workshops independently for title, description, image addition, replacement, removal, keyboard ordering, alt text, both arrows and the one-image minimum. They also verified search, collection and category selection, cover restore, announcement and section visibility, protected ordering, grouped undo/redo, section restore, order restore and public draft isolation.
- Early isolated test runs exposed selector ambiguity for controls inside collapsed inspector groups and a Vite reload during a workshop test. The selectors were updated to use visible named controls or their specific group, and the complete suite passed after the code stabilized.
- Both loopback URLs returned HTTP 200 after the review server restarted. The changes and all evidence remain local.
