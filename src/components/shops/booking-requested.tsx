import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { formatHomeAddress } from '@/components/shops/home-visit-details';
import { Button } from '@/components/ui/button';
import { Page } from '@/components/ui/page';
import { Detail, Section } from '@/components/ui/section';
import { formatDate, formatRupees, formatTime } from '@/lib/format';
import { Booking } from '@/types/booking';

// Shown once a test or package booking has been sent to the centre.
export function BookingRequested({ booking }: { booking: Booking }) {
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
          <Detail label={booking.packageTests?.length ? 'Package' : 'Service'} value={booking.serviceName} />
          {booking.packageTests?.length ? (
            <Detail label="Tests" value={booking.packageTests.join(', ')} />
          ) : null}
          {booking.collectionType === 'home' && booking.homeAddress && (
            <Detail label="Home sample collection at" value={formatHomeAddress(booking.homeAddress)} />
          )}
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
