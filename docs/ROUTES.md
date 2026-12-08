# Route inventory

A4.0 has independent production routers. The storefront keeps the public paths listed here. For dedicated Admin Central, read the legacy `/admin` prefix below as the admin domain root. For example, `/admin/catalog` becomes `/catalog`. Dedicated Admin also has `/login`. The combined local and Pages previews retain their legacy paths. See [deployment architecture](deployment-architecture.md).

Paths are provisional and centralized in `src/app/router/paths.ts`. One registry and shell support both direct and client navigation. Admin department label, order, route and description live in `src/features/admin/departments.ts`.

| Path | Layout | A2.0 access | Foundation status | Next milestone |
| --- | --- | --- | --- | --- |
| `/` | Storefront | Public | Preliminary homepage | A3 |
| `/shop` | Storefront | Public | Sample artwork grid | A4 |
| `/search` | Storefront | Public | Search placeholder | A4 |
| `/collections` | Storefront | Public | Sample collection index | A4 |
| `/collections/:slug` | Storefront | Public | Sample detail or not found | A4 |
| `/artwork/:slug` | Storefront | Public | Sample detail or not found | A5 |
| `/archive` | Storefront | Public | Sold artwork sample | A5 |
| `/about` | Storefront | Public | Studio placeholder | A6 |
| `/journal` | Storefront | Public | Journal placeholder | A6 |
| `/contact` | Storefront | Public | Contact placeholder | A6 |
| `/inquiries` | Storefront | Public | Inquiry placeholder | A5–A7 |
| `/faq` | Storefront | Public | Customer care placeholder | A6 |
| `/cart` | Storefront | Public | Bag placeholder | A9 |
| `/checkout` | Storefront | Public | Unavailable placeholder | A9 |
| `/order-confirmation` | Storefront | Public | Confirmation placeholder | A9 |
| `/login` | Storefront | Public | Sign-in placeholder | A7, A10 |
| `/register` | Storefront | Public | Registration placeholder | A7, A10 |
| `/account` | Storefront | Anonymous access screen | Customer data gated | A7, A10 |
| `/account/orders` | Storefront | Anonymous access screen | Order history gated | A10 |
| `/account/favorites` | Storefront | Anonymous access screen | Favorites gated | A10 |
| `/privacy` | Storefront | Public | Policy placeholder | A6, A11 |
| `/terms` | Storefront | Public | Policy placeholder | A6, A11 |
| `/shipping-returns` | Storefront | Public | Policy placeholder | A6, A9 |
| `/admin` | Admin Central | Loopback development demo | Sample dashboard | A8 |
| `/admin/catalog` | Admin Central | Loopback development demo | Department placeholder | A8 |
| `/admin/orders` | Admin Central | Loopback development demo | Department placeholder | A8 |
| `/admin/customers` | Admin Central | Loopback development demo | Department placeholder | A8 |
| `/admin/finance` | Admin Central | Loopback development demo | Department placeholder | A8 |
| `/admin/settings` | Admin Central | Loopback development demo | Department placeholder | A8 |
| `/admin/website-studio` | Website Studio | Loopback development demo | Redirect to Homepage | A3.1 |
| `/admin/website-studio/homepage` | Website Studio | Loopback development demo | Homepage draft editor | A3.1–A3.2 |
| `/admin/website-studio/media` | Website Studio | Loopback development demo | Media Library and local file management | A3.4 |
| `/admin/website-studio/{shop,product,collections,category,global-elements}` | Website Studio | Loopback development demo | Future template workspaces | Later milestones |
| `/admin/*` | Admin Central | Loopback development demo | Admin fallback | A8 |
| `/admin-demo` | Admin Central demo | Public, Pages preview only | Read-only fictional dashboard | A2.1 |
| `/admin-demo/{catalog,orders,customers,finance,settings}` | Admin Central demo | Public, Pages preview only | Read-only department previews | A2.1 |
| `*` | Storefront | Public | Not-found page with recovery link | A11 |

Sample collection slugs include `coastal-essence` and `material-studies`. The A3.3 carousel links to `natural-forms`, `organic-expressions` and `timeless-patina` through the same collection detail route. The latter two entries are editorial previews. None of the three new entries has verified artwork memberships. Artwork examples include `luminous-path`, `textured-calm`, `still-waters`, `gilded-tide`, `coastal-light` and `low-tide-study`. A3.2 homepage merchandise links use the existing `/shop?category=…` query. Shop filters its published sample grid and shows an empty state for recognized categories without entries. Legacy Resin Paintings and Limited Editions links remain recognized. Bespoke Commissions opens `/inquiries?subject=bespoke-commissions`, which identifies the subject and links to the studio contact preview.

The A3.4 workshop links reuse `/about?workshop=resin-studio`, `/about?workshop=paper-workshop`, and `/about?workshop=paint-atelier`. A known workshop shows its title and description on the existing Studio template. The base Studio URL and unknown values show the general Studio placeholder.

Website Studio Media Library is active at `/admin/website-studio/media` in loopback development. Homepage image selection opens the same library in a modal and keeps the editor route mounted. The local media middleware is unavailable in static builds.
