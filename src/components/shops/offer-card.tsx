import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatRupees } from '@/lib/format';
import { formatDistance } from '@/lib/geo/distance';
import { Offer } from '@/lib/shops/comparePrices';

export function OfferCard({ offer, onlyOffer }: { offer: Offer; onlyOffer: boolean }) {
  const { shop, shopService, finalPrice, extra } = offer;

  const lowest = extra === 0 && !onlyOffer;

  return (
    <View
      className={`gap-3 rounded-xl border bg-white p-4 shadow-sm ${
        lowest ? 'border-green-600' : 'border-transparent'
      }`}>
      {lowest && <Badge label="Lowest price" className="bg-green-100 text-green-800" />}

      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text role="heading" className="text-base font-semibold text-gray-900">
            {shop.name}
          </Text>
          <Text className="text-sm text-gray-600">
            {shop.address.addressLine}, {shop.address.city}
          </Text>
          <Text className="text-sm text-gray-600">
            {shopService.durationMinutes} minutes
            {shop.distanceKm === null ? '' : ` · ${formatDistance(shop.distanceKm)} away`}
          </Text>
        </View>

        <View className="items-end">
          <Text className="text-xl font-bold text-gray-900">{formatRupees(finalPrice)}</Text>
          {shopService.discountPercentage ? (
            <>
              <Text
                accessibilityLabel={`Was ${formatRupees(shopService.price)}`}
                className="text-sm text-gray-500 line-through">
                {formatRupees(shopService.price)}
              </Text>
              <Text className="text-sm text-green-700">
                {shopService.discountPercentage}% OFF
              </Text>
            </>
          ) : null}
        </View>
      </View>

      {extra > 0 && (
        <Text className="text-sm text-gray-600">{formatRupees(extra)} more than the lowest</Text>
      )}

      <Button
        variant={lowest || onlyOffer ? 'primary' : 'secondary'}
        title="Book Now"
        accessibilityLabel={`Book at ${shop.name} for ${formatRupees(finalPrice)}`}
        onPress={() =>
          router.push({
            pathname: '/shops/[shopId]/services/[serviceId]',
            params: { shopId: shop._id, serviceId: shopService.serviceId._id },
          })
        }
      />
    </View>
  );
}
