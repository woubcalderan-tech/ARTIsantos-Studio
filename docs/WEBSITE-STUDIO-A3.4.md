# Website Studio A3.4 Media Library

The Media Library follows the supplied administrative mockup. It uses the existing Admin Central navigation and Website Studio colors. The folder tree, image workspace, and asset inspector scroll independently. The folder and inspector panels can be toggled. Asset names, counts, dimensions, status, references and storage totals come from indexed data.

## Local storage and service

The Vite development server mounts the loopback-only media service at `/__studio-media`. The management route is `/admin/website-studio/media`. The standard and Pages builds remain static. They omit the editor route and media processing service.

| Storage | Contents |
| --- | --- |
| `.studio-media/index.json` | Asset metadata, stored digests, folder tree, favorites and variant descriptors |
| `.studio-media/<asset UUID>/original` | Byte-exact uploaded original, outside the public directory |
| `.studio-media/<asset UUID>/w*.webp` and optional `thumb.webp` | Responsive derivatives and browsing thumbnail |
| `.studio-media/legacy-thumbs/` | Thumbnails keyed to existing protected repository paths and source digests |
| `.studio-media/leases.json` | Expiring asset references from active drafts and undo/redo stacks, with no stored page content |

`STUDIO_MEDIA_DIR` can override the root. Use one development process at a time for a given store. The server serializes mutations and atomically replaces metadata. Processed derivatives and the original are staged before becoming visible. Deleting eligible assets moves their directories into a temporary trash location, commits metadata, and removes the variants and original together. Startup reconciles interrupted deletion against the index. Keep the archive and index together for backup and stop the development server before copying or restoring. Any unindexed directories left by an operating-system crash during upload should be reviewed before removal.

The reusable `MediaService` contract covers snapshot reads, uploads, management actions, and draft leases. The Admin Central workspace and the homepage image picker share the same React library views and adapter. A new upload becomes available to all compatible fields by asset UUID. Folder moves, filename display changes, and favorites affect metadata only. All Media and Favorites are virtual views. Supplied folder names and the hierarchy are fixed, and new folders can be nested, renamed, or moved. A folder cycle is rejected on the server.

## Upload and optimization

| Rule | Behavior |
| --- | --- |
| Accepted source | Still JPEG, PNG and WebP, validated with Sharp/libvips from binary content |
| Encoded size | Default 24 MiB, adjustable through `STUDIO_MEDIA_MAX_BYTES` |
| Decoded dimensions | Default 8,000 px on either side and 40 megapixels, adjustable through `STUDIO_MEDIA_MAX_DIMENSION` and `STUDIO_MEDIA_MAX_PIXELS` |
| Duplicate | SHA-256 of source bytes. Matching content reuses an existing record even under a different filename. |
| Browser queue | Per-file pending, upload progress, processing, ready and failed states. Cancel is offered during queueing and transfer. Retry retains the file and chosen folder for that workspace visit. Files fully received can finish processing if the interface closes. |
| Web variants | Widths up to 2,560, 1,920, 1,280 and 960 px, limited to the actual source width and deduplicated. WebP quality 87, alpha quality 100. |
| Library thumbnail | Width up to 360 px. Small images reuse their web variant. Repository thumbnails live separately from their protected sources. |
| Orientation and color | Apply EXIF orientation to derivatives and convert to sRGB. Preserve alpha and proportions. Original files stay byte-exact. |

File size, real dimensions and exact reduced ratios are indexed. The approximate ratio filters use a 4% tolerance. Match guidance in the selection modal uses a 12% crop threshold, and compares effective cover resolution to the approved viewport slot. The admin card loads a thumbnail. Draft rendering requests an optimized web derivative by a target width. Existing repository sources retain their original published paths and are never regenerated in place.

## Context-aware selection and positioning

Every existing customizable homepage image field, including workshop additions, opens the same media workspace in a modal. It displays the destination and inherited viewport specifications above the selector. Selecting or uploading in the modal leaves the draft alone until **Use image** is confirmed. The confirmed selection creates a draft history entry and updates the real storefront iframe. Cancel returns focus to the original control.

Crop & Focus previews the intended ratio with a permitted focal position. Confirming an image applies focus to that use of the image. Management mode can preview crop and focus without changing individual storefront references. The original and its derivatives remain source-ratio files. Manual crop boxes and re-encoding custom crops are future extensions.

The shipped homepage and catalog resolve existing sources to deterministic legacy IDs. Uploaded references resolve to immutable UUID paths. Published usage is computed from the actual homepage, catalog and registered brand icon references. Active editor references and retained undo/redo references are registered per tab with expiring leases. The server checks protection when deleting, including during a bulk request. Leases renew about every 30 seconds while editing and expire after five minutes if a stopped tab cannot release them. Leases are recovered on a server restart and contain only media UUIDs, labels and metadata. They do not restore homepage drafts.

## Local trust boundary and A3.5

The media endpoint is mounted only in Vite development for loopback hosts and connections. Write requests require the same browser origin. Original and administrative variant downloads require a local media session cookie. Vite file serving denies direct access to the private storage root, including an override. The browser opens that session only from the existing development demo. The session trusts users with access to the loopback development machine. It does not provide a production staff identity or authorization system. Existing public repository images retain their previous access. New public-facing derivatives use a separate endpoint and contain no original binary. Displayed web images can be copied.

A3.5 can add durable drafts and revision references using the same asset IDs. A production adapter should use authenticated staff actions, trusted processing, access-controlled originals, public derivatives, transactional metadata and durable reference checks. Supabase migrations, hosted storage, production publishing, and draft persistence remain outside this milestone. **Save Draft** and **Publish** remain disabled.

## Files

- Local service and runtime configuration are in `build/media-library.ts`, `vite.config.ts`, `package.json`, `package-lock.json`, and `.gitignore`.
- Shared data and rendering changes are in `src/domain/contracts/media.ts`, `src/data/fixtures/{media-library,homepage,storefront-globals,workshops}.ts`, `src/lib/{artwork-media,media-usage}.ts`, `src/components/storefront/ArtworkImage.tsx`, and `src/features/homepage/{registry.tsx,validate-draft.ts}`.
- The workspace, inspector, picker and adapter are in `src/features/media-library/`, with integration in `src/features/website-studio/{HomepageEditor,HomepageInspector,inspector-fields}.tsx`, `src/app/layouts/AdminLayout.tsx`, `src/app/router/router.tsx`, `src/styles/media-library.css`, and `src/main.tsx`.
- Browser coverage is in `tests/browser/{development,media}.spec.ts` and `playwright.config.ts`. The server-restart check is `scripts/verify-media-persistence.mjs`.

## Representative optimization comparison

The textured sample uses the approved hero asset decoded to a PNG upload. The square and portrait samples verify alpha and EXIF handling. The web column reports the largest available web variant for each file. All sizes are actual bytes.

| Upload sample | Original bytes | Largest WebP bytes | Oriented dimensions |
| --- | ---: | ---: | --- |
| Homepage texture PNG | 1,423,619 | 88,294 | 1800 × 680 |
| Transparent square PNG | 23,066 | 2,028 | 1024 × 1024 |
| EXIF-rotated JPEG | 7,804 | 2,154 | 880 × 1320 |
| Small WebP | 162 | 164 | 190 × 240 |

Chromium downloaded the private originals and verified their SHA-256 hashes against all four uploads. The derivatives decoded at their indexed dimensions and byte counts. The transparent variant retained alpha, and the portrait was oriented correctly. A separate 3024 × 1820 upload produced a 2560-pixel derivative and survived a local runtime restart. The small WebP remained the same dimensions and re-encoded two bytes larger. The texture comparison also checks decoded RGB pixels, with a mean channel difference of about 0.70 on a 0–255 scale at matching dimensions. The equal-size and enlarged comparison retained the visible marbling gradients and fine texture in the inspected sample. Local visual evidence is under `verification/website-studio/a3.4/`.

## Visual and browser evidence

- The approved published storefront captures match byte for byte at 1440 × 900, 768 × 1024, and 390 × 844.
- The library was captured at 1440 × 900, 1366 × 768, 768 × 1024, and 390 × 844. Tablet and mobile were also checked with the folder panel and asset inspector expanded. Neither layout had page-wide horizontal overflow.
- The local evidence includes grid and list views, folder navigation, visible file metadata and upload results, exact-size optimization comparison, contextual picker guidance and focus adjustment, and published and active-draft protection.
- Browser tests exercised selection by named controls, cancellation and focus return, upload during selection, real preview updates, and undo/redo. Published and active-draft references were rejected by the deletion service. The server also denied unauthenticated original downloads, cross-origin session requests, and direct Vite file URLs for the private media directory.

## Technical checks

- Strict TypeScript, lint, all 9 unit and component tests, the standard production build, and all 20 Chromium development and production browser tests passed.
- `npm run test:media:persistence` passed. It verified the encoded-size limit, private original hashes and transparent derivatives, nested folders and favorites after restart, folder-cycle rejection, lease recovery, mixed protected and eligible deletion, and removal of the deleted asset directory.
- An early restart run exposed a Windows file handle held by Sharp's path-based thumbnail metadata reader. Reading that metadata from a buffer resolved the lock. An interim browser run timed out during a Vite configuration change. The complete fixed-code browser rerun passed.
- The Media Library, Homepage Editor, and public storefront returned HTTP 200 on the loopback review server.
- The Pages build and both local Pages compatibility tests passed. Neither the editable Media Library route nor its read-only demo counterpart was generated.
