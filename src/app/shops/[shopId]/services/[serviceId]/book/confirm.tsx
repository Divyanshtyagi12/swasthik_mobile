import { router, useLocalSearchParams } from 'expo-router';

import { BookingConfirmation } from '@/components/shops/booking-confirmation';
import { canBookAtHome } from '@/components/shops/booking-schedule';
import { LoadStatus } from '@/components/ui/feedback';
import { Detail } from '@/components/ui/section';
import { discountedPrice } from '@/lib/shops/price';
import { useShopService } from '@/lib/shops/useShopService';

export default function ConfirmBookingScreen() {
  const { shopId, serviceId, date, time, visit } = useLocalSearchParams<{
    shopId: string;
    serviceId: string;
    date?: string;
    time?: string;
    visit?: string;
  }>();

  const { data, error, loading, reload } = useShopService(shopId, serviceId);

  if (!data) {
    return <LoadStatus error={error} refreshing={loading} onRetry={reload} />;
  }

  return (
    <BookingConfirmation
      title="Confirm Appointment"
      shop={data.shopId}
      homeAllowed={canBookAtHome(data.shopId, data.homeCollection !== false)}
      amount={discountedPrice(data.price, data.discountPercentage)}
      details={<Detail label="Service" value={data.serviceId.name} />}
      request={{ serviceId }}
      confirmPath={`/shops/${shopId}/services/${serviceId}/book/confirm`}
      date={date}
      time={time}
      visit={visit}
      onChooseTime={() =>
        router.dismissTo({
          pathname: '/shops/[shopId]/services/[serviceId]/book',
          params: { shopId, serviceId, visit },
        })
      }
    />
  );
}
