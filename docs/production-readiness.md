# Production readiness

A4.0 prepares static packages and local development. Production editing, durable drafts and staff access depend on backend work.

| Capability | Local behavior | Production dependency |
| --- | --- | --- |
| Administrator authentication | Opt-in loopback fixture session | Supabase Auth, invitation or staff provisioning, verified roles and server-enforced authorization |
| Customer accounts | Separate storefront routes and fixture service | Customer session separate from administrator authorization |
| Catalog, inventory and orders | Fixture services and domain contracts | One Supabase project with protected read/write APIs and tested RLS |
| Website content | Shared typed revision fixture and responsive isolated preview | Versioned draft and published records, audit history, publishing, rollback and a read API restricted to published revisions |
| Media Library | Existing local index, folder tree, original bytes, WebP variants, thumbnails, favorites and draft leases | One shared storage system and indexed database with upload authorization, derivative processing, asset references and backup/restore |
| Production Admin routes | Dedicated login entry and deny-by-default access screen | Backend enforcement for every read and privileged operation, with no public administrator self-registration |

## Configuration

`.env.example` lists blank placeholders for the application URLs, environment selector and public Supabase inputs. The intended origins are `https://artisantosstudio.com` and `https://admin.artisantosstudio.com`. The Admin application uses the storefront URL for the outward link. The Admin URL is reserved for future authorized links or auth redirects. Treat every `VITE_` value as public. Place service-role credentials and backend secrets only in the server’s environment.

S1.0 configures the shared browser client and verifies public staging reachability. Independent hosted storefront builds show an unavailable state pending real data adapters. See the [Supabase environment setup](../supabase/README.md).

S1.1.1 applied the staff authorization migration and disabled public signup in staging. Live verification used disposable accounts that were removed after testing. Permanent Studio Owner and Developer admin accounts still need separate authorization and provisioning. Production Admin access remains closed. See [staff authentication](staff-authentication.md) and [Supabase setup](supabase-setup.md).

Use per-origin administrator sessions and explicit allowed auth redirects. Do not grant administrative roles to customer accounts by default. Issue short-lived authentication and test RLS for anonymous, customer and staff requests even if the subdomain or UI is bypassed. The current frontend route gate is a development boundary. Search-engine exclusion is independent of authorization.

## Media and content transition

Keep the existing adapters and local media directory until the owner approves the shared service and migration plan. Use immutable media identifiers and a verified manifest when moving originals and derived media. Validate byte hashes, index relationships, display assignments and backup restoration before changing published references. Preserve private originals and draft assets with storage policies. Publish only approved revisions and explicitly public derivatives.

Production requires a trusted media API or equivalent server-side functions for uploads, validation, image processing, write permissions and reference protection. Static hosting cannot run Sharp or use the developer’s filesystem. The currently deployed storefront assets are the repository’s public fixtures. The editor has no persistent draft or publish backend. Do not enable production editing until the backend and cross-origin preview protocol have been authorized and verified.
