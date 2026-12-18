import { useState } from 'react';

import { TestPriceRow } from '@/components/shops/test-price-row';
import { EmptyText, ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { SearchBar } from '@/components/ui/search-bar';
import { PageHeading } from '@/components/ui/section';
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

      {shown.map((prices) => (
        <TestPriceRow key={prices.test._id} prices={prices} />
      ))}
    </Page>
  );
}
