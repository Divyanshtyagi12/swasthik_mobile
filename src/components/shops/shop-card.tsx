import { router } from 'expo-router';
import { Linking, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { formatRupees } from '@/lib/format';
import { formatDistance, googleDirectionsUrl, hasCoordinates } from '@/lib/geo/distance';
import { PublicShop } from '@/types/publicShop';

export function ShopCard({ shop, hasLocation }: { shop: PublicShop; hasLocation: boolean }) {
  const { address } = shop;

  return (
    <View className="rounded-xl bg-white p-5 shadow-sm">
      <View className="flex-row items-start justify-between gap-3">
        <Text role="heading" className="flex-1 text-xl font-semibold text-gray-900">
          {shop.name}
        </Text>

        {shop.distanceKm !== null && (
          <View className="rounded-full bg-blue-50 px-3 py-1">
            <Text className="text-sm font-medium text-blue-700">
              {formatDistance(shop.distanceKm)} away
            </Text>
          </View>
        )}
      </View>

      {shop.description ? (
        <Text className="mt-2 text-sm text-gray-600">{shop.description}</Text>
      ) : null}

      <Text className="mt-3 text-sm text-gray-500">
        {address.addressLine}
        {'\n'}
        {address.city}, {address.state} - {address.pincode}
      </Text>

      {hasCoordinates(address) ? (
        <Button
          variant="link"
          title="Directions"
          accessibilityLabel={`Directions to ${shop.name}`}
          onPress={() => Linking.openURL(googleDirectionsUrl(address))}
          className="self-start"
        />
      ) : (
        hasLocation && (
          <Text className="mt-1 text-xs text-gray-500">
            Distance not available for this centre yet
          </Text>
        )
      )}

      <Text className="mb-3 mt-4 text-base font-semibold text-gray-900">Available Services</Text>

      <View className="gap-3">
        {shop.services.map((shopService) => {
          const service = shopService.serviceId;

          return (
            <View key={shopService._id} className="rounded-lg border border-gray-200 p-3">
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="text-base font-medium text-gray-900">{service.name}</Text>
                  <Text className="text-sm text-gray-500">
                    {shopService.durationMinutes} minutes
                  </Text>
                </View>

                <View className="items-end">
                  <Text className="text-base font-semibold text-gray-900">
                    {formatRupees(shopService.price)}
                  </Text>

                  {shopService.discountPercentage ? (
                    <Text className="text-sm text-green-700">
                      {shopService.discountPercentage}% OFF
                    </Text>
                  ) : null}
                </View>
              </View>

              <Button
                title="Book Now"
                accessibilityLabel={`Book ${service.name} at ${shop.name}`}
                onPress={() =>
                  router.push({
                    pathname: '/shops/[shopId]/services/[serviceId]',
                    params: { shopId: shop._id, serviceId: service._id },
                  })
                }
                className="mt-3"
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}
