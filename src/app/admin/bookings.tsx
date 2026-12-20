import { useState } from 'react';
import { Text, View } from 'react-native';

import { adminScreen, useAdminUser } from '@/components/admin/admin-provider';
import { HomeVisitDetails } from '@/components/shops/home-visit-details';
import { Badge } from '@/components/ui/badge';
import { Chips } from '@/components/ui/chips';
import { EmptyText, ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading } from '@/components/ui/section';
import { useAuthData } from '@/lib/auth/useAuthData';
import { formatDate, formatRupees, formatTime } from '@/lib/format';
import { Booking, BOOKING_STATUS_STYLES, BookingStatus } from '@/types/booking';

interface AdminBooking extends Booking {
  userId: { name?: string; email?: string; phoneNumber?: string } | null;
}

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const FILTERS: [BookingStatus | 'all', string][] = [
  ['all', 'All'],
  ['pending', STATUS_LABELS.pending],
  ['confirmed', STATUS_LABELS.confirmed],
  ['completed', STATUS_LABELS.completed],
  ['cancelled', STATUS_LABELS.cancelled],
];

function AdminBookings() {
  const [status, setStatus] = useState<BookingStatus | 'all'>('all');

  const { data, error, refreshing, reload } = useAuthData<{
    bookings: AdminBooking[];
    limit: number;
  }>(useAdminUser(), `/api/admin/bookings${status === 'all' ? '' : `?status=${status}`}`);

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <PageHeading title="Bookings" />

      <Chips options={FILTERS} value={status} onChange={setStatus} />

      {!data ? (
        <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />
      ) : (
        <>
          <ErrorText message={error} />

          {data.bookings.length === 0 && <EmptyText message="No bookings found." />}

          {data.bookings.map((booking) => (
            <View
              key={booking._id}
              className="flex-row items-start justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
              <View className="flex-1 gap-0.5">
                <Text className="text-base font-semibold text-gray-900">
                  {booking.serviceName}
                </Text>
                {booking.packageTests?.length ? (
                  <Text className="text-sm text-gray-600">
                    Package: {booking.packageTests.join(', ')}
                  </Text>
                ) : null}
                <Text className="text-sm text-gray-700">
                  {formatDate(booking.appointmentDate, 'UTC')}, {formatTime(booking.startTime)}
                </Text>
                <Text className="text-sm text-gray-600">{booking.shopName}</Text>
                <HomeVisitDetails booking={booking} />
                <Text className="text-sm text-gray-600">
                  {booking.userId
                    ? booking.userId.name || booking.userId.email || booking.userId.phoneNumber
                    : 'Deleted user'}
                </Text>
              </View>

              <View className="items-end gap-1">
                <Text className="text-base font-semibold text-gray-900">
                  {formatRupees(booking.finalPrice)}
                </Text>
                <Badge
                  label={STATUS_LABELS[booking.status]}
                  className={BOOKING_STATUS_STYLES[booking.status]}
                />
              </View>
            </View>
          ))}

          {data.bookings.length === data.limit && (
            <Text className="text-xs text-gray-500">Showing the latest {data.limit}.</Text>
          )}
        </>
      )}
    </Page>
  );
}

export default adminScreen(AdminBookings);
