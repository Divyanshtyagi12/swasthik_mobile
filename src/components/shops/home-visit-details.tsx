import { Linking, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { formatRupees } from '@/lib/format';
import { Booking } from '@/types/booking';

// "Flat 4, Shastri Nagar, near the temple, 250004".
export function formatHomeAddress(address: NonNullable<Booking['homeAddress']>) {
  return [address.addressLine, address.landmark, address.pincode].filter(Boolean).join(', ');
}

/*
 * A booking's home collection: a label for customers, and for the centre
 * also the address, a call button and directions for the collector.
 */

export function HomeVisitDetails({
  booking,
  forCentre = false,
}: {
  booking: Pick<Booking, 'collectionType' | 'homeAddress' | 'homeCollectionFee'>;
  forCentre?: boolean;
}) {
  const address = booking.homeAddress;

  if (booking.collectionType !== 'home' || !address) {
    return null;
  }

  const fee = booking.homeCollectionFee || 0;

  return (
    <View className="gap-1 rounded-lg bg-teal-50 p-3">
      <Text className="text-sm font-semibold text-teal-800">
        🏠 Home sample collection{fee > 0 ? ` · ${formatRupees(fee)} fee included` : ' · Free'}
      </Text>
      <Text className="text-sm text-gray-800">{formatHomeAddress(address)}</Text>

      {forCentre && (
        <View className="flex-row flex-wrap gap-x-5">
          <Button
            variant="link"
            title={`Call ${address.phoneNumber}`}
            accessibilityLabel={`Call the customer on ${address.phoneNumber}`}
            onPress={() => Linking.openURL(`tel:${address.phoneNumber}`)}
          />
          <Button
            variant="link"
            title="Open in Maps"
            accessibilityLabel="Open the customer's address in Maps"
            onPress={() =>
              Linking.openURL(
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  formatHomeAddress(address)
                )}`
              )
            }
          />
        </View>
      )}
    </View>
  );
}
