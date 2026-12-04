import { Link, router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { adminScreen, useAdminUser } from '@/components/admin/admin-provider';
import { Chips } from '@/components/ui/chips';
import { EmptyText, ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading } from '@/components/ui/section';
import { useAuthData } from '@/lib/auth/useAuthData';
import { formatDate } from '@/lib/format';
import { AdminShop } from '@/types/adminShop';
import { BUSINESS_TYPE_LABELS, SHOP_STATUS_LABELS, SHOP_STATUSES, ShopStatus } from '@/types/shop';

interface AdminShopsResponse {
  shops: AdminShop[];
  counts: Partial<Record<ShopStatus, number>>;
}

function AdminShops() {
  // The filter lives in the URL, so dashboard links work.
  const { status: requested } = useLocalSearchParams<{ status?: string }>();

  const status = SHOP_STATUSES.find((value) => value === requested) ?? 'pending';

  const { data, error, refreshing, reload } = useAuthData<AdminShopsResponse>(
    useAdminUser(),
    `/api/admin/shops?status=${status}`
  );

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <PageHeading title="Shop applications" />

      <Chips
        options={SHOP_STATUSES.map(
          (value) =>
            [
              value,
              data
                ? `${SHOP_STATUS_LABELS[value]} (${data.counts[value] || 0})`
                : SHOP_STATUS_LABELS[value],
            ] as const
        )}
        value={status}
        onChange={(value) => router.setParams({ status: value })}
      />

      {!data ? (
        <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />
      ) : (
        <>
          <ErrorText message={error} />

          {data.shops.length === 0 && (
            <EmptyText message={`No shops are ${SHOP_STATUS_LABELS[status].toLowerCase()}.`} />
          )}

          {data.shops.map((shop) => (
            <Link
              key={shop._id}
              href={{ pathname: '/admin/shops/[shopId]', params: { shopId: shop._id } }}
              asChild>
              <Pressable className="gap-0.5 rounded-xl bg-white p-4 shadow-sm">
                <Text className="text-base font-semibold text-gray-900">{shop.name}</Text>
                <Text className="text-sm text-gray-600">
                  {shop.businessType ? `${BUSINESS_TYPE_LABELS[shop.businessType]} · ` : ''}
                  {shop.address.city}, {shop.address.state}
                </Text>
                <Text className="text-sm text-gray-600">
                  {shop.ownerName || shop.ownerId?.name || 'Unnamed owner'} · {shop.phoneNumber}
                </Text>
                <Text className="text-xs text-gray-500">
                  {shop.submittedAt
                    ? `Submitted ${formatDate(shop.submittedAt)}`
                    : `Created ${formatDate(shop.createdAt)}`}
                </Text>
              </Pressable>
            </Link>
          ))}
        </>
      )}
    </Page>
  );
}

export default adminScreen(AdminShops);
