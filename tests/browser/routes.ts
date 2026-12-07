export const publicRoutes = [
  ['/', 'The extraordinary awaits.'], ['/shop', 'Shop'], ['/search', 'Search'],
  ['/collections', 'Collections'], ['/collections/coastal-essence', 'Coastal Essence'],
  ['/collections/material-studies', 'Material Studies'],
  ['/collections/natural-forms', 'Natural Forms'], ['/collections/organic-expressions', 'Organic Expressions'],
  ['/collections/timeless-patina', 'Timeless Patina'],
  ['/artwork/luminous-path', 'Luminous Path'], ['/artwork/still-waters', 'Still Waters'],
  ['/artwork/gilded-tide', 'Gilded Tide'], ['/artwork/coastal-light', 'Coastal Light'],
  ['/artwork/low-tide-study', 'Low Tide Study'], ['/archive', 'Artwork archive'],
  ['/about', 'The Studio'], ['/journal', 'Journal'], ['/contact', 'Contact'], ['/inquiries', 'Artwork inquiries'],
  ['/faq', 'Frequently asked questions'], ['/cart', 'Shopping bag'], ['/checkout', 'Checkout'],
  ['/order-confirmation', 'Order confirmation'], ['/login', 'Sign in'], ['/register', 'Create an account'],
  ['/account', 'My account'], ['/account/orders', 'My orders'], ['/account/favorites', 'Favorites'],
  ['/privacy', 'Privacy'], ['/terms', 'Terms'], ['/shipping-returns', 'Shipping & returns'],
  ['/artwork/unknown', 'Page not found'], ['/collections/unknown', 'Page not found'], ['/not-a-route', 'Page not found'],
] as const

export const adminRoutes = [
  ['/admin', 'Dashboard'], ['/admin/catalog', 'Catalog'], ['/admin/orders', 'Orders'],
  ['/admin/customers', 'Customers'], ['/admin/finance', 'Finance'], ['/admin/settings', 'Settings'],
] as const
