import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BookingSchedule, canBookAtHome, type Visit } from '@/components/shops/booking-schedule';
import { PackageSummary } from '@/components/shops/package-summary';
import { Button } from '@/components/ui/button';
import { LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading } from '@/components/ui/section';
import { usePackage } from '@/lib/packages/usePackage';

export default function BookPackageScreen() {
  const params = useLocalSearchParams<{ shopId: string; packageId: string; visit?: string }>();
  const { shopId, packageId } = params;

  const { data, error, loading, reload } = usePackage(shopId, packageId);

  const [visit, setVisit] = useState<Visit>(params.visit === 'home' ? 'home' : 'centre');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  if (!data) {
    return <LoadStatus error={error} refreshing={loading} onRetry={reload} />;
  }

  const homeAllowed = canBookAtHome(data.shopId, data.homeCollection);
  const where: Visit = homeAllowed ? visit : 'centre';

  return (
    <Page>
      <PageHeading
        title="Book Your Package"
        description="All the tests are done in one visit. Choose where, then a date and time."
      />

      <PackageSummary pkg={data} />

      <BookingSchedule
        shop={data.shopId}
        homeAllowed={homeAllowed}
        amount={data.price}
        // No booking after the offer's last day.
        lastDay={data.validUntil?.slice(0, 10)}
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
            pathname: '/shops/[shopId]/packages/[packageId]/book/confirm',
            params: { shopId, packageId, date, time, visit: where },
          })
        }
      />
    </Page>
  );
}
