import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { TestPriceRow } from '@/components/shops/test-price-row';
import { Button } from '@/components/ui/button';
import { ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { CONCERN_INFO, isConcern } from '@/lib/catalogue/concerns';
import { useCustomerLocation } from '@/lib/geo/useCustomerLocation';
import { useTestPrices } from '@/lib/shops/useTestPrices';

/*
 * Every test listed under one health concern, with its lowest price.
 * Tapping a test compares what each centre charges for it.
 */

export default function CategoryScreen() {
  const { concern } = useLocalSearchParams<{ concern: string }>();

  const { ready, location } = useCustomerLocation();
  const { prices, error, refreshing, reload } = useTestPrices(location, ready);

  if (!isConcern(concern)) {
    return (
      <Page>
        <Stack.Screen options={{ title: 'Category' }} />
        <View className="items-center gap-4 rounded-2xl bg-white p-6 shadow-sm">
          <Text className="text-center text-base text-gray-700">
            This category doesn&apos;t exist.
          </Text>
          <Button title="See all tests" onPress={() => router.replace('/compare')} />
        </View>
      </Page>
    );
  }

  const info = CONCERN_INFO[concern];

  const title = <Stack.Screen options={{ title: info.label }} />;

  if (!prices) {
    return (
      <>
        {title}
        <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />
      </>
    );
  }

  const tests = prices.tests.filter(({ test }) => test.concerns?.includes(concern));

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      {title}

      <View className="flex-row items-center gap-4">
        <View
          accessible={false}
          className={`h-16 w-16 items-center justify-center rounded-2xl ${info.tileClass}`}>
          <Image
            source={info.icon}
            style={{ width: 40, height: 40 }}
            contentFit="contain"
            alt=""
            accessible={false}
          />
        </View>

        <View className="flex-1 gap-1">
          <Text role="heading" className="text-2xl font-bold text-gray-900">
            {info.label}
          </Text>
          <Text className="text-base text-gray-600">{info.description}</Text>
        </View>
      </View>

      <ErrorText message={error} />

      {tests.length === 0 ? (
        <View className="items-center gap-4 rounded-2xl bg-white p-6 shadow-sm">
          <Text className="text-center text-base text-gray-700">
            No centre offers a test in this category yet.
          </Text>
          <Button title="See all tests" onPress={() => router.replace('/compare')} />
        </View>
      ) : (
        <>
          <Text className="text-sm text-gray-600">
            {tests.length === 1 ? '1 test' : `${tests.length} tests`}. Choose one to compare prices
            at each centre.
          </Text>

          <View className="gap-3">
            {tests.map((testPrices) => (
              <TestPriceRow key={testPrices.test._id} prices={testPrices} showDescription />
            ))}
          </View>
        </>
      )}
    </Page>
  );
}
