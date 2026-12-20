import { router, useLocalSearchParams } from 'expo-router';

import { BookingConfirmation } from '@/components/shops/booking-confirmation';
import { canBookAtHome } from '@/components/shops/booking-schedule';
import { LoadStatus } from '@/components/ui/feedback';
import { Detail } from '@/components/ui/section';
import { formatRupees } from '@/lib/format';
import { usePackage } from '@/lib/packages/usePackage';

export default function ConfirmPackageScreen() {
  const { shopId, packageId, date, time, visit } = useLocalSearchParams<{
    shopId: string;
    packageId: string;
    date?: string;
    time?: string;
    visit?: string;
  }>();

  const { data, error, loading, reload } = usePackage(shopId, packageId);

  if (!data) {
    return <LoadStatus error={error} refreshing={loading} onRetry={reload} />;
  }

  return (
    <BookingConfirmation
      title="Confirm Package Booking"
      shop={data.shopId}
      homeAllowed={canBookAtHome(data.shopId, data.homeCollection)}
      amount={data.price}
      details={
        <>
          <Detail label="Package" value={data.name} />
          <Detail label="Tests" value={data.tests.map((test) => test.name).join(', ')} />
          <Detail label="Package saving" value={formatRupees(data.saving)} />
        </>
      }
      request={{ packageId }}
      confirmPath={`/shops/${shopId}/packages/${packageId}/book/confirm`}
      date={date}
      time={time}
      visit={visit}
      onChooseTime={() =>
        router.dismissTo({
          pathname: '/shops/[shopId]/packages/[packageId]/book',
          params: { shopId, packageId, visit },
        })
      }
    />
  );
}
