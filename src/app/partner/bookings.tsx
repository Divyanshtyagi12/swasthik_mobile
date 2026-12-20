import { useState } from 'react';
import { Linking, Text, View } from 'react-native';

import { BookingReport, BookingReportInfo } from '@/components/partner/booking-report';
import { ownerScreen, useOwnerShop } from '@/components/partner/partner-provider';
import { HomeVisitDetails } from '@/components/shops/home-visit-details';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading, Section } from '@/components/ui/section';
import { TextField } from '@/components/ui/text-field';
import { hasAppointmentStarted } from '@/lib/appointments/hasAppointmentStarted';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthData } from '@/lib/auth/useAuthData';
import { errorMessage } from '@/lib/errorMessage';
import { formatDate, formatRupees, formatTime } from '@/lib/format';
import { Booking, BOOKING_STATUS_STYLES, BookingStatus } from '@/types/booking';

interface PartnerBooking extends Omit<Booking, 'shopName'> {
  endTime: string;
  userId: { name?: string; email?: string; phoneNumber?: string } | null;
  report?: BookingReportInfo | null;
}

type Action = 'confirm' | 'complete' | 'cancel';

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Waiting for you',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const isOpen = (booking: PartnerBooking) =>
  booking.status === 'pending' || booking.status === 'confirmed';

const started = (booking: PartnerBooking) =>
  hasAppointmentStarted(booking.appointmentDate, booking.startTime);

interface BookingHandlers {
  busyId: string | null;
  onAction: (booking: PartnerBooking, action: Action, reason?: string) => void;
  onReport: (bookingId: string, report: BookingReportInfo) => void;
}

function BookingCard({
  booking,
  busyId,
  onAction,
  onReport,
}: { booking: PartnerBooking } & BookingHandlers) {
  const { user } = useOwnerShop();

  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');

  const customer = booking.userId;

  const disabled = busyId !== null;
  const busy = busyId === booking._id;

  const hasStarted = started(booking);

  return (
    <View className="gap-3 rounded-lg border border-gray-200 p-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text className="text-base font-semibold text-gray-900">{booking.serviceName}</Text>
          {booking.packageTests?.length ? (
            <Text className="text-sm font-medium text-blue-700">
              Package: {booking.packageTests.join(', ')}
            </Text>
          ) : null}
          <Text className="text-sm text-gray-700">
            {formatDate(booking.appointmentDate, 'UTC')}, {formatTime(booking.startTime)} –{' '}
            {formatTime(booking.endTime)}
          </Text>
          <Text className="text-sm text-gray-600">{customer?.name || 'Customer'}</Text>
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

      <HomeVisitDetails booking={booking} forCentre />

      {customer && (customer.phoneNumber || customer.email) && (
        <View className="flex-row flex-wrap gap-x-5">
          {customer.phoneNumber && (
            <Button
              variant="link"
              title={customer.phoneNumber}
              accessibilityLabel={`Call ${customer.phoneNumber}`}
              onPress={() => Linking.openURL(`tel:${customer.phoneNumber}`)}
            />
          )}
          {customer.email && (
            <Button
              variant="link"
              title={customer.email}
              accessibilityLabel={`Email ${customer.email}`}
              onPress={() => Linking.openURL(`mailto:${customer.email}`)}
            />
          )}
        </View>
      )}

      {booking.status === 'cancelled' && (
        <Text className="text-sm text-gray-600">
          Cancelled by {booking.cancelledBy === 'shop' ? 'you' : 'the customer'}
          {booking.cancellationReason ? `: ${booking.cancellationReason}` : ''}
        </Text>
      )}

      {isOpen(booking) && !cancelling && (
        <View className="flex-row flex-wrap gap-3">
          {hasStarted ? (
            <Button
              title={busy ? 'Saving...' : 'Mark completed'}
              disabled={disabled}
              onPress={() => onAction(booking, 'complete')}
            />
          ) : (
            <>
              {booking.status === 'pending' && (
                <Button
                  variant="success"
                  title={busy ? 'Saving...' : 'Confirm'}
                  disabled={disabled}
                  onPress={() => onAction(booking, 'confirm')}
                />
              )}
              <Button
                variant="dangerOutline"
                title="Cancel booking"
                disabled={disabled}
                onPress={() => setCancelling(true)}
              />
            </>
          )}
        </View>
      )}

      {cancelling && (
        <View className="gap-3 rounded-lg bg-red-50 p-3">
          <TextField
            label="Reason, shown to the customer"
            value={reason}
            onChangeText={setReason}
            maxLength={500}
            placeholder="For example: technician unavailable"
          />
          <View className="flex-row flex-wrap gap-3">
            <Button
              variant="danger"
              title={busy ? 'Cancelling...' : 'Cancel booking'}
              disabled={disabled || !reason.trim()}
              onPress={() => onAction(booking, 'cancel', reason)}
            />
            <Button
              variant="secondary"
              title="Keep booking"
              disabled={disabled}
              onPress={() => setCancelling(false)}
            />
          </View>
        </View>
      )}

      {booking.status === 'completed' && (
        <BookingReport
          user={user}
          appointmentId={booking._id}
          report={booking.report || null}
          onUploaded={(report) => onReport(booking._id, report)}
        />
      )}
    </View>
  );
}

function BookingSection({
  title,
  empty,
  bookings,
  handlers,
}: {
  title: string;
  empty: string;
  bookings: PartnerBooking[];
  handlers: BookingHandlers;
}) {
  return (
    <Section title={`${title} (${bookings.length})`}>
      {bookings.length === 0 && <Text className="text-sm text-gray-600">{empty}</Text>}

      {bookings.map((booking) => (
        <BookingCard key={`${booking._id} ${booking.status}`} booking={booking} {...handlers} />
      ))}
    </Section>
  );
}

function PartnerBookings() {
  const { user, shop, setPendingBookings } = useOwnerShop();

  const { data, error, refreshing, reload, setData } = useAuthData<{ bookings: PartnerBooking[] }>(
    user,
    '/api/partner/bookings'
  );

  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  if (!data) {
    return <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />;
  }

  const { bookings } = data;

  const waiting = (list: PartnerBooking[]) =>
    list.filter((item) => item.status === 'pending' && !started(item));

  const runAction = async (booking: PartnerBooking, action: Action, reason?: string) => {
    setBusyId(booking._id);
    setActionError('');

    try {
      const result = await authFetch<{ booking: PartnerBooking }>(
        user,
        `/api/partner/bookings/${booking._id}/status`,
        { method: 'POST', body: JSON.stringify({ action, reason }) }
      );

      const updated = bookings.map((item) =>
        // Keep the report info, which the status response leaves out.
        item._id === result.booking._id ? { ...item, ...result.booking } : item
      );

      setData(() => ({ bookings: updated }));
      setPendingBookings(waiting(updated).length);
    } catch (error) {
      setActionError(errorMessage(error, 'Action failed'));
    }

    setBusyId(null);
  };

  const handlers: BookingHandlers = {
    busyId,
    onAction: runAction,
    onReport: (bookingId, report) =>
      setData((current) => ({
        bookings: current.bookings.map((item) =>
          item._id === bookingId ? { ...item, report } : item
        ),
      })),
  };

  // The API sends newest first; upcoming lists read better soonest first.
  const toConfirm = waiting(bookings).reverse();

  const upcoming = bookings
    .filter((item) => item.status === 'confirmed' && !started(item))
    .reverse();

  const toComplete = bookings.filter((item) => isOpen(item) && started(item));

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <PageHeading
        title="Bookings"
        description={
          shop.status === 'approved'
            ? 'Confirm new bookings so customers know their appointment is set. Customers are emailed when you confirm or cancel.'
            : 'Customers can book once your centre is approved.'
        }
      />

      <ErrorText message={actionError || error} />

      <BookingSection
        title="Waiting for you to confirm"
        empty="No new bookings to confirm."
        bookings={toConfirm}
        handlers={handlers}
      />
      <BookingSection
        title="Upcoming confirmed"
        empty="No confirmed upcoming appointments."
        bookings={upcoming}
        handlers={handlers}
      />
      {toComplete.length > 0 && (
        <BookingSection
          title="Time passed: mark completed"
          empty=""
          bookings={toComplete}
          handlers={handlers}
        />
      )}
      <BookingSection
        title="Past and cancelled"
        empty="No past bookings yet."
        bookings={bookings.filter((item) => !isOpen(item))}
        handlers={handlers}
      />
    </Page>
  );
}

export default ownerScreen(PartnerBookings);
