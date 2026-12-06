# Route inventory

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
| `/admin/*` | Admin Central | Loopback development demo | Admin fallback | A8 |
| `/admin-demo` | Admin Central demo | Public, Pages preview only | Read-only fictional dashboard | A2.1 |
| `/admin-demo/{catalog,orders,customers,finance,settings}` | Admin Central demo | Public, Pages preview only | Read-only department previews | A2.1 |
| `*` | Storefront | Public | Not-found page with recovery link | A11 |

Sample collection slugs are `coastal-essence` and `material-studies`. Artwork examples include `luminous-path`, `textured-calm`, `still-waters`, `gilded-tide`, `coastal-light` and `low-tide-study`. Homepage category links carry a provisional query parameter to the shop. The shop acknowledges the category and displays its shared sample grid.
