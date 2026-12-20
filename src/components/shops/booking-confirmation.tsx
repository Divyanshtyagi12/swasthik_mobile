import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Text } from 'react-native';

import { BookingRequested } from '@/components/shops/booking-requested';
import { HomeAddressForm } from '@/components/shops/home-address-form';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { Detail, Section } from '@/components/ui/section';
import { TIME_SLOTS } from '@/lib/appointments/timeSlots';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthUser } from '@/lib/auth/useAuthUser';
import { isDateString } from '@/lib/dates';
import { errorMessage } from '@/lib/errorMessage';
import { formatDate, formatRupees, formatTime } from '@/lib/format';
import {
  EMPTY_HOME_ADDRESS,
  homeAddressProblem,
  saveHomeAddress,
} from '@/lib/shops/savedHomeAddress';
import { Booking } from '@/types/booking';
import {
  homeVisitFee,
  homeVisitOrDefault,
  servedPincodes,
  weekdayOf,
} from '@/types/homeVisit';
import { PublicShop } from '@/types/publicShop';

/*
 * The last step of booking a test or a package: check the details, add
 * the address for home collection, and send the booking.
 */

export function BookingConfirmation({
  title,
  shop,
  homeAllowed,
  amount,
  details,
  request,
  confirmPath,
  date,
  time,
  visit,
  onChooseTime,
}: {
  title: string;
  shop: Pick<PublicShop, '_id' | 'name' | 'address' | 'homeCollection' | 'homeVisit'>;
  homeAllowed: boolean;
  // What the tests cost, before any collection fee.
  amount: number;
  // What is being booked, shown above the date.
  details: ReactNode;
  // serviceId or packageId, sent with the booking.
  request: { serviceId: string } | { packageId: string };
  // This screen's path, to come back to after logging in.
  confirmPath: string;
  date?: string;
  time?: string;
  visit?: string;
  onChooseTime: () => void;
}) {
  const { user, loading: authLoading } = useAuthUser();

  const [address, setAddress] = useState(EMPTY_HOME_ADDRESS);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const atHome = visit === 'home' && homeAllowed;

  const homeVisit = homeVisitOrDefault(shop.homeVisit);
  const fee = atHome ? homeVisitFee(homeVisit, amount) : 0;
  const served = servedPincodes(homeVisit, shop.address.pincode);

  if (booking) {
    return <BookingRequested booking={booking} />;
  }

  const validTime =
    isDateString(date) &&
    Boolean(time) &&
    (atHome
      ? homeVisit.slots.includes(time!) && homeVisit.days.includes(weekdayOf(date))
      : TIME_SLOTS.includes(time!));

  if (!validTime) {
    return (
      <Page>
        <Section>
          <Text className="text-base text-gray-700">Please choose a date and time first.</Text>
          <Button title="Choose a time" onPress={onChooseTime} />
        </Section>
      </Page>
    );
  }

  const confirmBooking = async () => {
    if (atHome) {
      const problem = homeAddressProblem(address, served);

      if (problem) {
        setError(problem);
        return;
      }

      // Kept for next time, and through logging in.
      await saveHomeAddress(address);
    }

    if (!user) {
      const next = `${confirmPath}?date=${date}&time=${encodeURIComponent(time!)}&visit=${atHome ? 'home' : 'centre'}`;

      router.push({ pathname: '/login', params: { next } });
      return;
    }

    setSaving(true);
    setError('');

    try {
      const result = await authFetch<{ appointment: Booking }>(user, '/api/appointments', {
        method: 'POST',
        body: JSON.stringify({
          shopId: shop._id,
          ...request,
          appointmentDate: date,
          startTime: time,
          collectionType: atHome ? 'home' : 'centre',
          homeAddress: atHome ? address : undefined,
        }),
      });

      setBooking(result.appointment);
    } catch (error) {
      setError(errorMessage(error, 'Failed to create appointment'));
    }

    setSaving(false);
  };

  return (
    <Page>
      <Section title={title}>
        {details}
        <Detail label="Healthcare Provider" value={shop.name} />
        <Detail
          label="Where"
          value={atHome ? 'Home sample collection' : `At the centre, ${shop.address.addressLine}`}
        />
        <Detail label="Date" value={formatDate(date, 'UTC')} />
        <Detail label={atHome ? 'Collector arrives around' : 'Time'} value={formatTime(time!)} />
      </Section>

      {atHome && (
        <HomeAddressForm
          value={address}
          onChange={(value) => {
            setAddress(value);
            setError('');
          }}
          served={served}
          disabled={saving}
        />
      )}

      <Section title="Amount">
        {atHome ? (
          <>
            <Detail label="Tests" value={formatRupees(amount)} />
            <Detail
              label="Home collection"
              value={fee === 0 ? 'Free' : formatRupees(fee)}
            />
            <Detail
              label="Total, paid at collection"
              value={formatRupees(Math.round((amount + fee) * 100) / 100)}
            />
          </>
        ) : (
          <Detail label="Amount, paid at the centre" value={formatRupees(amount)} />
        )}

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
          <Button variant="secondary" title="Choose another time" onPress={onChooseTime} />
        )}
      </Section>
    </Page>
  );
}
