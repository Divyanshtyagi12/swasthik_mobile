import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { EmptyText, ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { SearchBar } from '@/components/ui/search-bar';
import { PageHeading } from '@/components/ui/section';
import { formatRupees } from '@/lib/format';
import { useCustomerLocation } from '@/lib/geo/useCustomerLocation';
import { useTestPrices } from '@/lib/shops/useTestPrices';

export default function CompareScreen() {
  const { ready, location } = useCustomerLocation();

  const { prices, error, refreshing, reload } = useTestPrices(location, ready);

  const [search, setSearch] = useState('');

  if (!prices) {
    return <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />;
  }

  const query = search.trim().toLowerCase();

  const shown = prices.tests.filter(
    ({ test }) =>
      test.name.toLowerCase().includes(query) || test.category.toLowerCase().includes(query)
  );

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <PageHeading
        title="Compare test prices"
        description="Choose a test to see what each centre charges right now."
      />

      <SearchBar
        value={search}
        onChangeText={setSearch}
        onSubmit={() => {}}
        onClear={() => setSearch('')}
        label="Search tests to compare"
        placeholder="Search tests"
      />

      <ErrorText message={error} />

      {shown.length === 0 && (
        <EmptyText
          message={query ? `No tests match "${search.trim()}".` : 'No tests are available yet.'}
        />
      )}

      {shown.map(({ test, offers }) => (
        <Link
          key={test._id}
          href={{ pathname: '/compare/[serviceId]', params: { serviceId: test._id } }}
          asChild>
          <Pressable className="flex-row items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900">{test.name}</Text>
              <Text className="text-sm text-gray-600">
                {offers.length === 1 ? '1 centre' : `${offers.length} centres`}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-xs text-gray-500">
                {offers.length === 1 ? 'Price' : 'Lowest price'}
              </Text>
              <Text className="text-lg font-bold text-gray-900">
                {formatRupees(offers[0].finalPrice)}
              </Text>
            </View>
          </Pressable>
        </Link>
      ))}
    </Page>
  );
}
