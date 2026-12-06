# Design system

The approved desktop references inform composition and visual direction. Colors, spacing and individual components are provisional.

| System | Foundation |
| --- | --- |
| Storefront | Bodoni Moda Variable headings and italic accents, Inter Variable body, warm ivory #fffdfa, cream #f1ebe2, charcoal #29241e, champagne #a87643, warm borders #e5ded4 and charcoal footer #2c2723 |
| Admin Central | Inter Variable throughout, navy #16213a sidebar, pale blue-gray #f3f6fc workspace, white surfaces, blue #244ccc primary and semantic status tones |
| Shared | Local licensed fonts with system fallbacks, 20–80px fluid storefront gutters, 1280px content maximum, subtle corners and visible keyboard outlines |
| Motion | Short interaction transitions, manual carousel navigation and a reduced-motion override |

## Component responsibilities

- Shared Button, ButtonLink and IconButton distinguish actions and navigation. Input, Select and the native Dialog retain standard browser interactions. Badge conveys labeled status. Card groups surface content. Container, PageHeader and Breadcrumb set content hierarchy. LoadingState, EmptyState and ErrorState handle route or content states.
- StorefrontHeader and StorefrontFooter own shared navigation. HeroBanner composes collection slides. SectionHeading and EditorialSection format editorial content. CategoryCard, CollectionCard, ArtworkCard and ArtworkGrid present linked cards and sample artwork pricing. NewsletterSection displays its availability.
- AdminSidebar and AdminTopbar own staff navigation and presentation utilities. AdminPageHeader and ActionToolbar hold page actions. MetricCard and DashboardPanel organize summary and operational data. DataTable, FilterToolbar and ActivityList provide compact management display.

The temporary wordmark uses plain text. Local WebP placeholder textures indicate aspect ratios and image placement. Final artwork images and the official logo remain approval items. Narrow-width reflow preserves the same page and navigation structure.
