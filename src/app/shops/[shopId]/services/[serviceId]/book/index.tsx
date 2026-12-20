import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BookingSchedule, canBookAtHome, type Visit } from '@/components/shops/booking-schedule';
import { ServiceSummary } from '@/components/shops/service-summary';
import { Button } from '@/components/ui/button';
import { LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading } from '@/components/ui/section';
import { discountedPrice } from '@/lib/shops/price';
import { useShopService } from '@/lib/shops/useShopService';

export default function BookScreen() {
  // visit=home starts on home collection, from the home screen's filter.
  const params = useLocalSearchParams<{ shopId: string; serviceId: string; visit?: string }>();
  const { shopId, serviceId } = params;

  const { data, error, loading, reload } = useShopService(shopId, serviceId);

  const [visit, setVisit] = useState<Visit>(params.visit === 'home' ? 'home' : 'centre');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  if (!data) {
    return <LoadStatus error={error} refreshing={loading} onRetry={reload} />;
  }

  const homeAllowed = canBookAtHome(data.shopId, data.homeCollection !== false);
  const where: Visit = homeAllowed ? visit : 'centre';

  return (
    <Page>
      <PageHeading
        title="Book Your Appointment"
        description={
          homeAllowed
            ? 'Choose a centre visit or home collection, then a date and time.'
            : 'Select a date and time for your appointment.'
        }
      />

      <ServiceSummary service={data} />

      <BookingSchedule
        shop={data.shopId}
        homeAllowed={homeAllowed}
        amount={discountedPrice(data.price, data.discountPercentage)}
        visit={where}
        onVisitChange={(value) => {
          setVisit(value);
          setDate('');
          setTime('');
        }}
        date={date}
        onDateChange={setDate}
        time={time}
        onTimeChange={setTime}
      />

      <Button
        title="Continue to Confirmation"
        disabled={!date || !time}
        onPress={() =>
          router.push({
            pathname: '/shops/[shopId]/services/[serviceId]/book/confirm',
            params: { shopId, serviceId, date, time, visit: where },
          })
        }
      />
    </Page>
  );
}
