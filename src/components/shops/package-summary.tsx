import { Text, View } from 'react-native';

import { Section } from '@/components/ui/section';
import { formatRupees } from '@/lib/format';
import { PackageDetails, savingPercent } from '@/types/package';

const tagClass = 'overflow-hidden rounded-lg px-3 py-2 text-sm';

// The package being booked, at the top of the booking screen.
export function PackageSummary({ pkg }: { pkg: PackageDetails }) {
  return (
    <Section>
      <View>
        <Text className="text-xl font-semibold text-gray-900">{pkg.name}</Text>
        <Text className="text-sm text-gray-500">{pkg.shopId.name}</Text>
      </View>

      <Text className="text-sm text-gray-700">
        Includes {pkg.tests.map((test) => test.name).join(', ')}
      </Text>

      <View className="flex-row flex-wrap gap-3">
        <Text className={`${tagClass} bg-gray-100 text-gray-900`}>{formatRupees(pkg.price)}</Text>
        <Text className={`${tagClass} bg-gray-100 text-gray-900`}>
          About {pkg.durationMinutes} minutes
        </Text>
        <Text className={`${tagClass} bg-green-100 text-green-700`}>
          Save {formatRupees(pkg.saving)} ({savingPercent(pkg)}%)
        </Text>
      </View>
    </Section>
  );
}
