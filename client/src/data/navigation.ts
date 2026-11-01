/** Navigation destinations for the public website, in display order. */
export interface NavItem {
  label: string;
  to: string;
}

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Our Vision', to: '/vision-and-mission' },
  { label: 'Communities', to: '/communities' },
  { label: 'Explore the Network', to: '/network' },
  { label: 'Resources', to: '/resources' },
  { label: 'Contact', to: '/contact' },
];

export const FOOTER_LEGAL_ITEMS: NavItem[] = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms and Conditions', to: '/terms' },
  { label: 'Community Guidelines', to: '/community-guidelines' },
  { label: 'Cookie Policy', to: '/cookie-policy' },
];
