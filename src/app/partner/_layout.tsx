import { usePathname } from 'expo-router';
import { Text } from 'react-native';

import { AreaLayout, type AreaLink } from '@/components/layout/area-layout';
import { PartnerProvider, usePartner } from '@/components/partner/partner-provider';
import { Badge } from '@/components/ui/badge';
import { SHOP_STATUS_LABELS, SHOP_STATUS_STYLES } from '@/types/shop';

function PartnerArea() {
  const pathname = usePathname();

  const { shop, services, documents, pendingBookings } = usePartner();

  const links: Omit<AreaLink, 'active'>[] = shop
    ? [
        { href: '/partner', label: 'Dashboard', description: 'Status and submission' },
        {
          href: '/partner/bookings',
          label: 'Bookings',
          description: 'Confirm appointments',
          badge: pendingBookings,
        },
        {
          href: '/partner/shop',
          label: 'My Shop',
          description: 'Manage centre details',
          done: documents.length > 0,
        },
        {
          href: '/partner/tests',
          label: 'My Tests',
          description: 'Manage tests and prices',
          done: services.some((service) => service.isAvailable),
        },
        {
          href: '/partner/packages',
          label: 'Packages & offers',
          description: 'Bundle tests at a lower price',
        },
        {
          href: '/partner/availability',
          label: 'Availability',
          description: 'Booking slots and home collection',
        },
      ]
    : [{ href: '/partner/register', label: 'Register', description: 'Create owner account' }];

  return (
    <AreaLayout
      heading={
        <>
          <Text className="text-base font-semibold text-gray-900">
            {shop?.name || 'List your centre'}
          </Text>
          {shop && (
            <Badge
              label={SHOP_STATUS_LABELS[shop.status]}
              className={SHOP_STATUS_STYLES[shop.status]}
            />
          )}
        </>
      }
      links={links.map((link) => ({ ...link, active: pathname === link.href }))}
    />
  );
}

export default function PartnerLayout() {
  return (
    <PartnerProvider>
      <PartnerArea />
    </PartnerProvider>
  );
}
