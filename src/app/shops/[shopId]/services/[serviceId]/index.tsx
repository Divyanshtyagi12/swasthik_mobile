import { router, useLocalSearchParams } from 'expo-router';
import { type ReactNode } from 'react';
import { ActivityIndicator, Linking, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { formatRupees } from '@/lib/format';
import { googleDirectionsUrl, hasCoordinates } from '@/lib/geo/distance';
import { homeCollectionBadge } from '@/lib/shops/homeVisit';
import { discountedPrice } from '@/lib/shops/price';
import { homeVisitOrDefault } from '@/types/homeVisit';
import { useShopService } from '@/lib/shops/useShopService';

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="min-w-36 flex-1 rounded-lg bg-gray-50 p-4">
      <Text className="text-sm text-gray-500">{label}</Text>
      {children}
    </View>
  );
}

export default function ServiceScreen() {
  const { shopId, serviceId, visit } = useLocalSearchParams<{
    shopId: string;
    serviceId: string;
    visit?: string;
  }>();

  const insets = useSafeAreaInsets();

  const { data, error, loading, reload } = useShopService(shopId, serviceId);

  if (!data) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-gray-50 p-6">
        {loading ? (
          <>
            <ActivityIndicator color="#2563eb" />
            <Text className="text-base text-gray-600">Loading test details...</Text>
          </>
        ) : (
          <>
            <Text role="alert" className="text-center text-base text-red-600">
              {error}
            </Text>
            <Button title="Try again" onPress={reload} />
            <Button variant="link" title="See all centres" onPress={() => router.dismissTo('/')} />
          </>
        )}
      </View>
    );
  }

  const { serviceId: service, shopId: shop } = data;
  const { address } = shop;

  const discount = data.discountPercentage || 0;

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      contentContainerClassName="mx-auto w-full max-w-4xl p-4"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
      <View className="rounded-2xl bg-white shadow-sm">
        <View className="p-6">
          <Text className="text-sm font-medium text-blue-600">{service.category}</Text>

          <Text role="heading" className="mt-2 text-3xl font-bold text-gray-900">
            {service.name}
          </Text>

          {service.description ? (
            <Text className="mt-3 text-base text-gray-600">{service.description}</Text>
          ) : null}
        </View>

        <View className="border-t border-gray-200 p-6">
          <Text role="heading" className="text-lg font-semibold text-gray-900">
            Service Details
          </Text>

          <View className="mt-4 flex-row flex-wrap gap-3">
            <Stat label="Price">
              <Text className="mt-1 text-xl font-bold text-gray-900">
                {formatRupees(discountedPrice(data.price, discount))}
              </Text>

              {discount > 0 && (
                <Text
                  accessibilityLabel={`Was ${formatRupees(data.price)}`}
                  className="text-sm text-gray-500 line-through">
                  {formatRupees(data.price)}
                </Text>
              )}
            </Stat>

            <Stat label="Duration">
              <Text className="mt-1 text-xl font-bold text-gray-900">
                {data.durationMinutes} min
              </Text>
            </Stat>

            {discount > 0 && (
              <Stat label="Discount">
                <Text className="mt-1 text-xl font-bold text-green-700">{discount}%</Text>
              </Stat>
            )}

            {shop.homeCollection && (
              <Stat label="Home collection">
                {data.homeCollection === false ? (
                  <Text className="mt-1 text-base font-semibold text-gray-900">
                    Centre visit only
                  </Text>
                ) : (
                  <Text className="mt-1 text-base font-semibold text-teal-700">
                    🏠 {homeCollectionBadge(homeVisitOrDefault(shop.homeVisit))}
                  </Text>
                )}
              </Stat>
            )}
          </View>

          <Button
            variant="link"
            title="Compare prices at other centres"
            onPress={() =>
              router.push({ pathname: '/compare/[serviceId]', params: { serviceId } })
            }
            className="mt-2 self-start"
          />
        </View>

        <View className="border-t border-gray-200 p-6">
          <Text role="heading" className="text-lg font-semibold text-gray-900">
            Healthcare Provider
          </Text>

          <Text className="mt-3 text-xl font-bold text-gray-900">{shop.name}</Text>

          {shop.description ? (
            <Text className="mt-2 text-base text-gray-600">{shop.description}</Text>
          ) : null}

          <Text className="mt-4 text-sm text-gray-600">
            {address.addressLine}
            {'\n'}
            {address.city}, {address.state} - {address.pincode}
          </Text>

          <View className="flex-row flex-wrap gap-x-5">
            <Button
              variant="link"
              title="View centre"
              accessibilityLabel={`View ${shop.name}`}
              onPress={() =>
                router.push({ pathname: '/shops/[shopId]', params: { shopId } })
              }
            />

            {hasCoordinates(address) && (
              <Button
                variant="link"
                title="Directions"
                accessibilityLabel={`Directions to ${shop.name}`}
                onPress={() => Linking.openURL(googleDirectionsUrl(address))}
              />
            )}
          </View>
        </View>

        <View className="border-t border-gray-200 p-6">
          <Button
            title="Continue to Booking"
            onPress={() =>
              router.push({
                pathname: '/shops/[shopId]/services/[serviceId]/book',
                params: { shopId, serviceId, ...(visit ? { visit } : {}) },
              })
            }
          />
        </View>
      </View>
    </ScrollView>
  );
}
