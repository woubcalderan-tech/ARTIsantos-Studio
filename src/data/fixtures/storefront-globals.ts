import { paths } from '../../app/router/paths.ts'
import type { StorefrontGlobalContent } from '../../domain/contracts/template-content'

export const storefrontGlobals: StorefrontGlobalContent = {
  announcement: 'HANDMADE ARTWORK FROM OUR SAN DIEGO STUDIO',
  announcementVisible: true,
  navigation: [
    { id: 'home', label: 'Home', to: paths.home },
    { id: 'shop', label: 'Shop', to: paths.shop },
    { id: 'collections', label: 'Collections', to: paths.collections },
    { id: 'studio', label: 'The Studio', to: paths.about },
    { id: 'journal', label: 'Journal', to: paths.journal },
    { id: 'contact', label: 'Contact', to: paths.contact },
  ],
  footer: {
    description: 'Original art, papier-mâché, fine art prints, restored furniture and milk paint. San Diego, California.',
    copyright: '© 2026 ARTIsantos Studio · Made slowly, meant to last.',
    location: 'SAN DIEGO • CALIFORNIA',
    groups: [
      { id: 'shop', title: 'Shop', links: [
        { id: 'prints', label: 'Fine art prints', to: paths.shop + '?category=' + encodeURIComponent('Fine art prints') },
        { id: 'paper', label: 'Papier-mâché art', to: paths.shop + '?category=' + encodeURIComponent('Papier-mâché art') },
        { id: 'art', label: 'Original art', to: paths.shop + '?category=' + encodeURIComponent('Original art') },
        { id: 'furniture', label: 'Restored furniture', to: paths.shop + '?category=' + encodeURIComponent('Restored furniture') },
        { id: 'paint', label: 'Milk paint products', to: paths.shop + '?category=' + encodeURIComponent('Milk paint products') },
      ] },
      { id: 'about', title: 'About', links: [
        { id: 'studio', label: 'The Studio', to: paths.about },
        { id: 'process', label: 'Our process', to: paths.about },
        { id: 'journal', label: 'Journal', to: paths.journal },
        { id: 'archive', label: 'Archive', to: paths.archive },
        { id: 'contact', label: 'Contact', to: paths.contact },
      ] },
      { id: 'care', title: 'Customer Care', links: [
        { id: 'shipping', label: 'Shipping', to: paths.shipping },
        { id: 'returns', label: 'Returns', to: paths.shipping },
        { id: 'care', label: 'Artwork care', to: paths.faq },
        { id: 'faq', label: 'FAQ', to: paths.faq },
      ] },
    ],
  },
}
