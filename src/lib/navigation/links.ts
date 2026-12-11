import { type Href } from 'expo-router';
import { type SymbolViewProps } from 'expo-symbols';

import { UserProfile } from '@/types/user';

/*
 * Every way into the app, shared by the menu and the links in the header.
 * Add new features here.
 */

export interface NavLink {
  label: string;
  href: Href;
  icon: SymbolViewProps['name'];
  // Opens one of the bottom tabs, so it goes back to it instead of opening
  // a second copy on top.
  tab?: boolean;
}

export interface NavSection {
  title: string;
  links: NavLink[];
}

const symbol = (
  ios: Extract<SymbolViewProps['name'], string>,
  android: 'search' | 'sell' | 'calendar_month' | 'description' | 'pill' | 'receipt_long' | 'storefront' | 'admin_panel_settings' | 'person' | 'login'
): SymbolViewProps['name'] => ({ ios, android, web: android });

export const FIND_TESTS: NavLink = {
  label: 'Find tests',
  href: '/',
  icon: symbol('magnifyingglass', 'search'),
  tab: true,
};

export const COMPARE_PRICES: NavLink = {
  label: 'Compare prices',
  href: '/compare',
  icon: symbol('tag', 'sell'),
};

export const MY_BOOKINGS: NavLink = {
  label: 'My Bookings',
  href: '/bookings',
  icon: symbol('calendar', 'calendar_month'),
  tab: true,
};

export const HEALTH_RECORDS: NavLink = {
  label: 'Health Records',
  href: '/records',
  icon: symbol('doc.text', 'description'),
  tab: true,
};

type Role = UserProfile['role'] | null;

export const centreLink = (role: Role): NavLink => ({
  label: role === 'shop_owner' ? 'Manage my centre' : 'List your centre',
  href: '/partner',
  icon: symbol('building.2', 'storefront'),
});

// What the account button on wide screens opens. Logging out is added by
// the menu, as it isn't a page.
export const accountLinks = (role: Role): NavLink[] => [
  { label: 'Profile', href: '/profile', icon: symbol('person', 'person'), tab: true },
  ...(role === 'admin'
    ? [
        {
          label: 'Admin panel',
          href: '/admin' as const,
          icon: symbol('gearshape', 'admin_panel_settings'),
        },
      ]
    : []),
];

export const LOGIN: NavLink = {
  label: 'Login',
  href: '/login',
  icon: symbol('person', 'login'),
};

export const menuSections = (loggedIn: boolean, role: Role): NavSection[] => [
  { title: 'Book a test', links: [FIND_TESTS, COMPARE_PRICES] },
  {
    title: 'My health',
    links: [
      MY_BOOKINGS,
      {
        label: 'Reports',
        href: '/records?tab=reports',
        icon: symbol('doc.text', 'description'),
        tab: true,
      },
      {
        label: 'Prescriptions',
        href: '/records?tab=prescriptions',
        icon: symbol('pills', 'pill'),
        tab: true,
      },
      {
        label: 'Invoices',
        href: '/records?tab=invoices',
        icon: symbol('receipt', 'receipt_long'),
        tab: true,
      },
    ],
  },
  { title: 'For centres', links: [centreLink(role)] },
  { title: 'Account', links: loggedIn ? accountLinks(role) : [LOGIN] },
];
