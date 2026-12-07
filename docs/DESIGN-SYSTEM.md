# Design system

The approved desktop references inform composition and visual direction. Colors, spacing and individual components are provisional.

| System | Foundation |
| --- | --- |
| Storefront | Bodoni Moda Variable headings and italic accents, Inter Variable body. A3.1 uses gallery white #ffffff, warm ivory #f5f2eb, warm beige #e5ded2, muted gold #aa9675 and soft charcoal #2d2c27. The hero uses lighter gold #cbb38b for the italic accent over artwork. |
| Admin Central | Inter Variable throughout, navy #16213a sidebar, pale blue-gray #f3f6fc workspace, white surfaces, blue #244ccc primary and semantic status tones |
| Shared | Local licensed fonts with system fallbacks, 20–80px fluid storefront gutters, 1280px content maximum, subtle corners and visible keyboard outlines |
| Motion | Short interaction transitions, manual carousel navigation and a reduced-motion override |

## Component responsibilities

- Shared Button, ButtonLink and IconButton distinguish actions and navigation. Input, Select and the native Dialog retain standard browser interactions. Badge conveys labeled status. Card groups surface content. Container, PageHeader and Breadcrumb set content hierarchy. LoadingState, EmptyState and ErrorState handle route or content states.
- StorefrontHeader and StorefrontFooter own shared navigation and use BrandLogo. The homepage hero presents a single artwork background and links to Shop and Collections. EditorialSection formats editorial content. CategoryCard, CollectionCard, ArtworkCard and ArtworkGrid present linked cards and sample artwork pricing. NewsletterSection displays its availability.
- AdminSidebar and AdminTopbar own staff navigation and presentation utilities. AdminPageHeader and ActionToolbar hold page actions. MetricCard and DashboardPanel organize summary and operational data. DataTable, FilterToolbar and ActivityList provide compact management display.

The official logo master lives in `assets/brand/master`. Display and icon derivatives live in `public/brand`. The header and charcoal footer use the single-line serif studio name shown in the refinement samples. The original stacked artwork remains available with its icon derivatives. The centered header keeps utility links in a separate row on narrow screens. The existing storefront tokens remain in use outside the A3.1 surfaces.
