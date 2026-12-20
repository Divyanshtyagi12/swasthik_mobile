import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { formatDate, formatRupees } from '@/lib/format';
import { PublicPackage, savingPercent } from '@/types/package';

/*
 * A package on a centre's page: its tests, the package price against
 * the tests booked one by one, and a Book button.
 */

export function PackageCard({ pkg, shopName }: { pkg: PublicPackage; shopName: string }) {
  const percent = savingPercent(pkg);

  return (
    <View className="gap-3 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text className="text-base font-semibold text-gray-900">{pkg.name}</Text>
          <Text className="text-xs font-medium uppercase text-blue-700">
            {pkg.tests.length} tests · one visit
          </Text>
        </View>

        <View className="rounded-full bg-green-100 px-3 py-1">
          <Text className="text-xs font-semibold text-green-800">Save {percent}%</Text>
        </View>
      </View>

      {pkg.description ? (
        <Text className="text-sm leading-5 text-gray-600">{pkg.description}</Text>
      ) : null}

      <View className="gap-1">
        {pkg.tests.map((test) => (
          <View key={test.serviceId} className="flex-row items-start gap-2">
            <Text accessible={false} className="text-sm text-green-700">
              ✓
            </Text>
            <Text className="flex-1 text-sm text-gray-800">{test.name}</Text>
          </View>
        ))}
      </View>

      <View className="flex-row items-end justify-between gap-3 border-t border-blue-100 pt-3">
        <View className="flex-1 gap-0.5">
          <View className="flex-row flex-wrap items-baseline gap-x-2">
            <Text className="text-xl font-bold text-gray-900">{formatRupees(pkg.price)}</Text>
            <Text
              accessibilityLabel={`${formatRupees(pkg.separatePrice)} if booked separately`}
              className="text-sm text-gray-500 line-through">
              {formatRupees(pkg.separatePrice)}
            </Text>
          </View>
          <Text className="text-sm font-medium text-green-700">
            You save {formatRupees(pkg.saving)}
          </Text>
          {pkg.validUntil ? (
            <Text className="text-xs text-orange-700">
              Offer ends {formatDate(pkg.validUntil, 'UTC')}
            </Text>
          ) : null}
        </View>

        <Button
          title="Book"
          accessibilityLabel={`Book ${pkg.name} at ${shopName} for ${formatRupees(pkg.price)}`}
          onPress={() =>
            router.push({
              pathname: '/shops/[shopId]/packages/[packageId]/book',
              params: { shopId: pkg.shopId, packageId: pkg._id },
            })
          }
        />
      </View>
    </View>
  );
}
