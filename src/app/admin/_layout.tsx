import { usePathname } from 'expo-router';
import { Text } from 'react-native';

import { AdminProvider } from '@/components/admin/admin-provider';
import { AreaLayout, type AreaLink } from '@/components/layout/area-layout';

const LINKS: (Omit<AreaLink, 'active' | 'href'> & {
  href:
    | '/admin'
    | '/admin/shops'
    | '/admin/tests'
    | '/admin/packages'
    | '/admin/users'
    | '/admin/bookings';
})[] = [
  { href: '/admin', label: 'Dashboard', description: 'Overview' },
  {
    href: '/admin/shops',
    label: 'Shop applications',
    description: 'Approve or reject centres',
  },
  { href: '/admin/tests', label: 'Test catalogue', description: 'Categories for each test' },
  { href: '/admin/packages', label: 'Packages', description: 'Offers from centres' },
  { href: '/admin/users', label: 'Users', description: 'Accounts and roles' },
  { href: '/admin/bookings', label: 'Bookings', description: 'All appointments' },
];

export default function AdminLayout() {
  const pathname = usePathname();

  return (
    <AdminProvider>
      <AreaLayout
        heading={<Text className="text-base font-semibold text-gray-900">Swasthik admin</Text>}
        links={LINKS.map((link) => ({
          ...link,
          // A single shop keeps "Shop applications" highlighted.
          active: link.href === '/admin' ? pathname === '/admin' : pathname.startsWith(link.href),
        }))}
      />
    </AdminProvider>
  );
}
