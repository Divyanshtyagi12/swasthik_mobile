import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { adminScreen, useAdminUser } from '@/components/admin/admin-provider';
import { Badge } from '@/components/ui/badge';
import { LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading, Section } from '@/components/ui/section';
import { StatLink } from '@/components/ui/stat-link';
import { useAuthData } from '@/lib/auth/useAuthData';
import { formatDate } from '@/lib/format';
import {
  BUSINESS_TYPE_LABELS,
  BusinessType,
  SHOP_STATUS_LABELS,
  SHOP_STATUS_STYLES,
  ShopStatus,
} from '@/types/shop';

interface Stats {
  shops: Record<string, number>;
  users: Record<string, number>;
  bookings: Record<string, number>;
  bookingsToday: number;
  waiting: {
    _id: string;
    name: string;
    status: ShopStatus;
    submittedAt?: string;
    businessType?: BusinessType;
    address?: { city: string };
  }[];
}

const sum = (counts: Record<string, number>) =>
  Object.values(counts).reduce((total, count) => total + count, 0);

function AdminDashboard() {
  const {
    data: stats,
    error,
    refreshing,
    reload,
  } = useAuthData<Stats>(useAdminUser(), '/api/admin/stats');

  if (!stats) {
    return <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />;
  }

  const { shops, users, bookings, bookingsToday, waiting } = stats;

  const toReview = (shops.pending || 0) + (shops.under_review || 0);

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <PageHeading title="Dashboard" />

      <View className="flex-row flex-wrap gap-3">
        <StatLink
          label="Applications to review"
          value={toReview}
          detail={`${shops.pending || 0} pending · ${shops.under_review || 0} under review`}
          href="/admin/shops?status=pending"
          highlight={toReview > 0}
        />
        <StatLink
          label="Live shops"
          value={shops.approved || 0}
          detail={`${shops.suspended || 0} suspended · ${shops.draft || 0} drafts`}
          href="/admin/shops?status=approved"
        />
        <StatLink
          label="Users"
          value={sum(users)}
          detail={`${users.shop_owner || 0} shop owners · ${users.admin || 0} admins`}
          href="/admin/users"
        />
        <StatLink
          label="Bookings today"
          value={bookingsToday}
          detail={`${sum(bookings)} bookings in total`}
          href="/admin/bookings"
        />
      </View>

      <Section title="Waiting longest">
        {waiting.length === 0 && (
          <Text className="text-sm text-gray-600">No applications are waiting for review.</Text>
        )}

        {waiting.map((shop) => (
          <Link
            key={shop._id}
            href={{ pathname: '/admin/shops/[shopId]', params: { shopId: shop._id } }}
            asChild>
            <Pressable className="flex-row items-center justify-between gap-3 rounded-lg border border-gray-200 p-3">
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900">{shop.name}</Text>
                <Text className="text-sm text-gray-600">
                  {[
                    shop.businessType && BUSINESS_TYPE_LABELS[shop.businessType],
                    shop.address?.city,
                    shop.submittedAt && `submitted ${formatDate(shop.submittedAt)}`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </View>
              <Badge
                label={SHOP_STATUS_LABELS[shop.status]}
                className={SHOP_STATUS_STYLES[shop.status]}
              />
            </Pressable>
          </Link>
        ))}
      </Section>
    </Page>
  );
}

export default adminScreen(AdminDashboard);
