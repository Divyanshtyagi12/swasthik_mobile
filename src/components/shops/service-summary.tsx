import { Text, View } from 'react-native';

import { Section } from '@/components/ui/section';
import { formatRupees } from '@/lib/format';
import { discountedPrice } from '@/lib/shops/price';
import { ShopServiceDetails } from '@/types/publicShop';

const tagClass = 'overflow-hidden rounded-lg px-3 py-2 text-sm';

export function ServiceSummary({ service }: { service: ShopServiceDetails }) {
  const discount = service.discountPercentage || 0;

  return (
    <Section>
      <View>
        <Text className="text-xl font-semibold text-gray-900">{service.serviceId.name}</Text>
        <Text className="text-sm text-gray-500">{service.shopId.name}</Text>
      </View>

      <View className="flex-row flex-wrap gap-3">
        <Text className={`${tagClass} bg-gray-100 text-gray-900`}>
          {formatRupees(discountedPrice(service.price, discount))}
        </Text>
        <Text className={`${tagClass} bg-gray-100 text-gray-900`}>
          {service.durationMinutes} minutes
        </Text>
        {discount > 0 && (
          <Text className={`${tagClass} bg-green-100 text-green-700`}>{discount}% OFF</Text>
        )}
      </View>
    </Section>
  );
}
