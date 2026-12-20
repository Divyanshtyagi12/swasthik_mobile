import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Bone } from '@/components/ui/skeleton';
import { formatRupees } from '@/lib/format';
import { formatDistance, googleDirectionsUrl, hasCoordinates } from '@/lib/geo/distance';
import { homeCollectionBadge } from '@/lib/shops/homeVisit';
import { discountedPrice } from '@/lib/shops/price';
import { homeVisitOrDefault } from '@/types/homeVisit';
import { PublicShop } from '@/types/publicShop';

// Tests shown before "Show all", so a big centre doesn't fill the screen.
const FIRST_TESTS = 3;

type ShopService = PublicShop['services'][number];

// One test with its price and a Book button. Also on the centre's profile.
export function ServiceRow({
  shop,
  shopService,
  atHome = false,
}: {
  shop: Pick<PublicShop, '_id' | 'name'>;
  shopService: ShopService;
  // Booking starts on home collection, when the customer filtered for it.
  atHome?: boolean;
}) {
  const service = shopService.serviceId;
  const discount = shopService.discountPercentage || 0;
  const price = discountedPrice(shopService.price, discount);

  return (
    <View className="flex-row items-center gap-3 border-t border-gray-100 py-3">
      <View className="flex-1 gap-0.5">
        <Text className="text-base font-medium text-gray-900">{service.name}</Text>

        <View className="flex-row flex-wrap items-baseline gap-x-2">
          <Text className="text-base font-semibold text-gray-900">{formatRupees(price)}</Text>

          {discount > 0 && (
            <>
              <Text
                accessibilityLabel={`Was ${formatRupees(shopService.price)}`}
                className="text-sm text-gray-500 line-through">
                {formatRupees(shopService.price)}
              </Text>
              <Text className="text-sm font-medium text-green-700">{discount}% OFF</Text>
            </>
          )}
        </View>

        <Text className="text-xs text-gray-500">{shopService.durationMinutes} minutes</Text>
      </View>

      <Button
        title="Book"
        accessibilityLabel={`Book ${service.name} at ${shop.name} for ${formatRupees(price)}`}
        onPress={() =>
          router.push({
            pathname: '/shops/[shopId]/services/[serviceId]',
            params: {
              shopId: shop._id,
              serviceId: service._id,
              ...(atHome ? { visit: 'home' } : {}),
            },
          })
        }
      />
    </View>
  );
}

export function ShopCard({
  shop,
  hasLocation,
  atHome = false,
}: {
  shop: PublicShop;
  hasLocation: boolean;
  atHome?: boolean;
}) {
  const { address, services } = shop;

  const [showAll, setShowAll] = useState(false);

  const shown = showAll ? services : services.slice(0, FIRST_TESTS);
  const hidden = services.length - FIRST_TESTS;

  return (
    <View className="rounded-xl bg-white p-5 shadow-sm">
      <View className="flex-row items-start justify-between gap-3">
        {/* A heading that is also a link to the centre's own page. */}
        <View role="heading" className="flex-1">
          <Link
            href={{ pathname: '/shops/[shopId]', params: { shopId: shop._id } }}
            accessibilityHint="Opens the centre's page"
            className="text-xl font-semibold text-gray-900 active:text-blue-700">
            {shop.name}
            <Text className="text-blue-600"> ›</Text>
          </Link>
        </View>

        <View className="items-end gap-1">
          {shop.distanceKm !== null && (
            <View className="rounded-full bg-blue-50 px-3 py-1">
              <Text className="text-sm font-medium text-blue-700">
                {formatDistance(shop.distanceKm)} away
              </Text>
            </View>
          )}

          {/* Packages are on the centre's page. */}
          {shop.offerCount ? (
            <Link
              href={{ pathname: '/shops/[shopId]', params: { shopId: shop._id } }}
              accessibilityLabel={`${shop.offerCount} package ${shop.offerCount === 1 ? 'offer' : 'offers'} at ${shop.name}`}
              className="rounded-full bg-orange-50 px-3 py-1 text-sm font-medium text-orange-700">
              {shop.offerCount} {shop.offerCount === 1 ? 'offer' : 'offers'} ›
            </Link>
          ) : null}
        </View>
      </View>

      {shop.homeCollection && (
        <View className="mt-2 flex-row">
          <Text className="overflow-hidden rounded-full bg-teal-50 px-3 py-1 text-sm font-medium text-teal-800">
            🏠 {homeCollectionBadge(homeVisitOrDefault(shop.homeVisit))}
          </Text>
        </View>
      )}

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

      <Text className="mb-1 mt-4 text-base font-semibold text-gray-900">
        Available tests ({services.length})
      </Text>

      {shown.map((shopService) => (
        <ServiceRow
          key={shopService._id}
          shop={shop}
          shopService={shopService}
          atHome={atHome}
        />
      ))}

      {hidden > 0 && (
        <Pressable
          role="button"
          aria-expanded={showAll}
          accessibilityLabel={
            showAll
              ? `Show fewer tests at ${shop.name}`
              : `Show all ${services.length} tests at ${shop.name}`
          }
          onPress={() => setShowAll(!showAll)}
          className="min-h-11 justify-center rounded-lg border-t border-gray-100 active:bg-gray-50">
          <Text className="text-center text-sm font-medium text-blue-700">
            {showAll ? 'Show fewer tests' : `Show all ${services.length} tests`}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

// The same shape as a ShopCard, while centres load.
export function ShopCardSkeleton() {
  return (
    <View className="gap-3 rounded-xl bg-white p-5 shadow-sm">
      <Bone className="h-6 w-2/3" />
      <Bone className="h-3.5 w-full" />
      <Bone className="h-3.5 w-1/2" />

      {[0, 1].map((row) => (
        <View key={row} className="flex-row items-center gap-3 border-t border-gray-100 pt-3">
          <View className="flex-1 gap-2">
            <Bone className="h-4 w-3/4" />
            <Bone className="h-4 w-1/3" />
          </View>
          <Bone className="h-11 w-16 rounded-lg" />
        </View>
      ))}
    </View>
  );
}
