import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { Detail, Section } from '@/components/ui/section';
import { TIME_SLOTS } from '@/lib/appointments/timeSlots';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthUser } from '@/lib/auth/useAuthUser';
import { isDateString } from '@/lib/dates';
import { errorMessage } from '@/lib/errorMessage';
import { formatDate, formatRupees, formatTime } from '@/lib/format';
import { discountedPrice } from '@/lib/shops/price';
import { useShopService } from '@/lib/shops/useShopService';
import { Booking } from '@/types/booking';

function BookingRequested({ booking }: { booking: Booking }) {
  return (
    <Page>
      <Section>
        <Text className="text-center text-5xl text-green-700">✓</Text>

        <View className="gap-2">
          <Text role="heading" className="text-center text-2xl font-bold text-gray-900">
            Booking requested
          </Text>
          <Text className="text-center text-base text-gray-600">
            Your request has been sent to {booking.shopName}. They will confirm your appointment.
          </Text>
        </View>

        <View className="gap-3 rounded-xl bg-gray-50 p-4">
          <Detail label="Service" value={booking.serviceName} />
          <Detail label="Date" value={formatDate(booking.appointmentDate, 'UTC')} />
          <Detail label="Time" value={formatTime(booking.startTime)} />
          <Detail label="Amount" value={formatRupees(booking.finalPrice)} />
          <Detail label="Status" value="Awaiting confirmation" />
        </View>

        <Button title="View my bookings" onPress={() => router.dismissTo('/bookings')} />
        <Button variant="secondary" title="Back to Home" onPress={() => router.dismissTo('/')} />
      </Section>
    </Page>
  );
}

export default function ConfirmBookingScreen() {
  const { shopId, serviceId, date, time } = useLocalSearchParams<{
    shopId: string;
    serviceId: string;
    date?: string;
    time?: string;
  }>();

  const { user, loading: authLoading } = useAuthUser();
  const { data, error: loadError, loading, reload } = useShopService(shopId, serviceId);

  const [booking, setBooking] = useState<Booking | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (booking) {
    return <BookingRequested booking={booking} />;
  }

  if (!data) {
    return <LoadStatus error={loadError} refreshing={loading} onRetry={reload} />;
  }

  const chooseTime = () =>
    router.dismissTo({
      pathname: '/shops/[shopId]/services/[serviceId]/book',
      params: { shopId, serviceId },
    });

  if (!isDateString(date) || !time || !TIME_SLOTS.includes(time)) {
    return (
      <Page>
        <Section>
          <Text className="text-base text-gray-700">Please choose a date and time first.</Text>
          <Button title="Choose a time" onPress={chooseTime} />
        </Section>
      </Page>
    );
  }

  const confirmBooking = async () => {
    if (!user) {
      const next = `/shops/${shopId}/services/${serviceId}/book/confirm?date=${date}&time=${encodeURIComponent(time)}`;

      router.push({ pathname: '/login', params: { next } });
      return;
    }

    setSaving(true);
    setError('');

    try {
      const result = await authFetch<{ appointment: Booking }>(user, '/api/appointments', {
        method: 'POST',
        body: JSON.stringify({ shopId, serviceId, appointmentDate: date, startTime: time }),
      });

      setBooking(result.appointment);
    } catch (error) {
      setError(errorMessage(error, 'Failed to create appointment'));
    }

    setSaving(false);
  };

  return (
    <Page>
      <Section title="Confirm Appointment">
        <Detail label="Service" value={data.serviceId.name} />
        <Detail label="Healthcare Provider" value={data.shopId.name} />
        <Detail label="Date" value={formatDate(date, 'UTC')} />
        <Detail label="Time" value={formatTime(time)} />
        <Detail
          label="Amount, paid at the centre"
          value={formatRupees(discountedPrice(data.price, data.discountPercentage))}
        />

        <ErrorText message={error} />

        <Button
          title={
            saving
              ? 'Creating Appointment...'
              : user || authLoading
                ? 'Confirm Appointment'
                : 'Login to confirm'
          }
          disabled={saving || authLoading}
          onPress={confirmBooking}
        />

        {error !== '' && (
          <Button variant="secondary" title="Choose another time" onPress={chooseTime} />
        )}
      </Section>
    </Page>
  );
}
