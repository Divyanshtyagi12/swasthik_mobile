import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { formatRupees } from '@/lib/format';
import { TestPrices } from '@/lib/shops/comparePrices';

// One test, its lowest price and how many centres offer it. Opens the
// price comparison for that test.
export function TestPriceRow({
  prices: { test, offers },
  showDescription = false,
}: {
  prices: TestPrices;
  showDescription?: boolean;
}) {
  const centres = offers.length === 1 ? '1 centre' : `${offers.length} centres`;

  return (
    <Link href={{ pathname: '/compare/[serviceId]', params: { serviceId: test._id } }} asChild>
      <Pressable className="flex-row items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm active:bg-gray-50">
        <View className="flex-1 gap-0.5">
          <Text className="text-base font-semibold text-gray-900">{test.name}</Text>

          {showDescription && test.description ? (
            <Text numberOfLines={2} className="text-sm text-gray-600">
              {test.description}
            </Text>
          ) : null}

          <Text className="text-sm text-gray-500">{centres}</Text>
        </View>

        <View className="items-end">
          <Text className="text-xs text-gray-500">
            {offers.length === 1 ? 'Price' : 'Lowest price'}
          </Text>
          <Text className="text-lg font-bold text-gray-900">
            {formatRupees(offers[0].finalPrice)}
          </Text>
        </View>

        <Text accessible={false} className="text-xl text-gray-400">
          ›
        </Text>
      </Pressable>
    </Link>
  );
}
