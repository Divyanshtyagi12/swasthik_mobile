import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { SignedIn } from '@/components/auth/signed-in';
import { HomeVisitDetails } from '@/components/shops/home-visit-details';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { Section } from '@/components/ui/section';
import { hasAppointmentStarted } from '@/lib/appointments/hasAppointmentStarted';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthData } from '@/lib/auth/useAuthData';
import { confirm } from '@/lib/confirm';
import { errorMessage } from '@/lib/errorMessage';
import { AuthUser } from '@/lib/firebase/types';
import { formatDate, formatRupees, formatTime } from '@/lib/format';
import { Booking, BOOKING_STATUS_STYLES, BookingStatus } from '@/types/booking';

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Awaiting confirmation',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const isUpcoming = (booking: Booking) =>
  (booking.status === 'pending' || booking.status === 'confirmed') &&
  !hasAppointmentStarted(booking.appointmentDate, booking.startTime);

function BookingCard({
  booking,
  cancelling = false,
  disabled = false,
  onCancel,
}: {
  booking: Booking;
  cancelling?: boolean;
  disabled?: boolean;
  onCancel?: () => void;
}) {
  return (
    <View className="rounded-lg border border-gray-200 p-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-1">
          <Text className="text-base font-semibold text-gray-900">{booking.serviceName}</Text>
          {booking.packageTests?.length ? (
            <Text className="text-sm text-gray-600">
              Package: {booking.packageTests.join(', ')}
            </Text>
          ) : null}
          <Text className="text-sm text-gray-600">{booking.shopName}</Text>
          <Text className="text-sm text-gray-600">
            {formatDate(booking.appointmentDate, 'UTC')} at {formatTime(booking.startTime)}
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

      {booking.collectionType === 'home' && (
        <View className="mt-2">
          <HomeVisitDetails booking={booking} />
        </View>
      )}

      {booking.status === 'cancelled' && booking.cancelledBy === 'shop' && (
        <Text className="mt-2 text-sm text-red-700">
          Cancelled by the centre
          {booking.cancellationReason ? `: ${booking.cancellationReason}` : ''}
        </Text>
      )}

      {onCancel && (
        <Button
          variant="dangerLink"
          title={cancelling ? 'Cancelling...' : 'Cancel booking'}
          accessibilityLabel={`Cancel ${booking.serviceName} at ${booking.shopName}`}
          disabled={disabled}
          onPress={onCancel}
          className="self-start"
        />
      )}
    </View>
  );
}

function Bookings({ user }: { user: AuthUser }) {
  const { data, error, refreshing, reload, setData } = useAuthData<{ appointments: Booking[] }>(
    user,
    '/api/appointments'
  );

  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState('');

  if (!data) {
    return <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />;
  }

  // The API sends the latest first; upcoming ones read better soonest first.
  const upcoming = data.appointments.filter(isUpcoming).reverse();
  const past = data.appointments.filter((booking) => !isUpcoming(booking));

  const cancel = async (booking: Booking) => {
    const confirmed = await confirm(
      `Cancel ${booking.serviceName} at ${booking.shopName}? This cannot be undone.`,
      'Cancel booking'
    );

    if (!confirmed) {
      return;
    }

    setCancellingId(booking._id);
    setCancelError('');

    try {
      const result = await authFetch<{ appointment: Booking }>(
        user,
        `/api/appointments/${booking._id}/cancel`,
        { method: 'POST' }
      );

      setData((current) => ({
        ...current,
        appointments: current.appointments.map((item) =>
          item._id === booking._id ? result.appointment : item
        ),
      }));
    } catch (error) {
      setCancelError(errorMessage(error, 'Failed to cancel booking'));
    }

    setCancellingId(null);
  };

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <ErrorText message={cancelError || error} />

      {data.appointments.length === 0 && (
        <Section>
          <Text className="text-base text-gray-600">You have no bookings yet.</Text>
          <Button title="Browse healthcare services" onPress={() => router.navigate('/')} />
        </Section>
      )}

      {upcoming.length > 0 && (
        <Section title="Upcoming">
          {upcoming.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              cancelling={cancellingId === booking._id}
              disabled={cancellingId !== null}
              onCancel={() => cancel(booking)}
            />
          ))}
        </Section>
      )}

      {past.length > 0 && (
        <Section title="Past and cancelled">
          {past.map((booking) => (
            <BookingCard key={booking._id} booking={booking} />
          ))}
        </Section>
      )}
    </Page>
  );
}

export default function BookingsScreen() {
  return (
    <SignedIn message="Log in to see your bookings." next="/bookings">
      {(user) => <Bookings user={user} />}
    </SignedIn>
  );
}
