import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { LocationBar } from '@/components/shops/location-bar';
import { OfferCard } from '@/components/shops/offer-card';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/chips';
import { ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading, Section } from '@/components/ui/section';
import { formatRupees } from '@/lib/format';
import { useCustomerLocation } from '@/lib/geo/useCustomerLocation';
import { nearestFirst } from '@/lib/shops/comparePrices';
import { useTestPrices } from '@/lib/shops/useTestPrices';

const SORTS = [
  ['price', 'Lowest price'],
  ['distance', 'Nearest'],
] as const;

export default function CompareTestScreen() {
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();

  const customer = useCustomerLocation();

  const { prices, error, refreshing, reload } = useTestPrices(customer.location, customer.ready);

  const [sort, setSort] = useState<'price' | 'distance'>('price');

  if (!prices) {
    return <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />;
  }

  const found = prices.tests.find(({ test }) => test._id === serviceId);

  if (!found) {
    return (
      <Page refreshing={refreshing} onRefresh={reload}>
        <Section>
          <Text className="text-base text-gray-700">
            No centre is offering this test at the moment.
          </Text>
          <Button title="See all tests" onPress={() => router.dismissTo('/compare')} />
        </Section>
      </Page>
    );
  }

  const { test, offers } = found;

  const cheapest = offers[0];
  const saving = offers[offers.length - 1].extra;

  const sortable = customer.location !== null && offers.length > 1;

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <PageHeading title={test.name} description={test.description} />

      <Section>
        <Text className="text-base text-gray-900">
          {offers.length === 1
            ? `Only ${cheapest.shop.name} offers this test right now, for `
            : `Lowest of ${offers.length} centres: `}
          <Text className="font-bold">{formatRupees(cheapest.finalPrice)}</Text>
          {offers.length === 1 ? '.' : ` at ${cheapest.shop.name}.`}
          {saving > 0 ? ` That is ${formatRupees(saving)} less than the highest.` : ''}
        </Text>
        <Text className="text-xs text-gray-500">
          Prices include discounts. Checked at{' '}
          {prices.checkedAt.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}.
        </Text>
        <Button
          variant="secondary"
          title={refreshing ? 'Checking...' : 'Check prices again'}
          disabled={refreshing}
          onPress={reload}
          className="self-start"
        />
        <ErrorText message={error} />
      </Section>

      {sortable && <Chips options={SORTS} value={sort} onChange={setSort} />}

      {(sortable && sort === 'distance' ? nearestFirst(offers) : offers).map((offer) => (
        <OfferCard
          key={offer.shopService._id}
          offer={offer}
          onlyOffer={offers.length === 1}
        />
      ))}

      {customer.location === null && (
        <LocationBar
          hasLocation={false}
          locating={customer.locating}
          error={customer.error}
          onLocate={customer.locate}
          onClear={customer.clear}
        />
      )}
    </Page>
  );
}
