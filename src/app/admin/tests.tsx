import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { adminScreen, useAdminUser } from '@/components/admin/admin-provider';
import { EmptyText, ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { SearchBar } from '@/components/ui/search-bar';
import { PageHeading } from '@/components/ui/section';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthData } from '@/lib/auth/useAuthData';
import { type Concern, CONCERN_INFO, CONCERNS } from '@/lib/catalogue/concerns';
import { errorMessage } from '@/lib/errorMessage';
import { CatalogueService } from '@/types/shop';

interface AdminTest extends CatalogueService {
  isActive: boolean;
}

function ConcernBox({
  label,
  checked,
  disabled,
  onPress,
}: {
  label: string;
  checked: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-11 flex-row items-center gap-2 rounded-full border px-3 ${
        checked ? 'border-blue-600 bg-blue-50' : 'border-gray-300 bg-white active:bg-gray-100'
      } ${disabled ? 'opacity-60' : ''}`}>
      <View
        className={`h-5 w-5 items-center justify-center rounded border ${
          checked ? 'border-blue-600 bg-blue-600' : 'border-gray-400 bg-white'
        }`}>
        {checked && <Text className="text-xs font-bold leading-4 text-white">✓</Text>}
      </View>
      <Text className={`text-sm ${checked ? 'font-medium text-blue-800' : 'text-gray-800'}`}>
        {label}
      </Text>
    </Pressable>
  );
}

function AdminTests() {
  const admin = useAdminUser();

  const { data, error, refreshing, reload, setData } = useAuthData<{ services: AdminTest[] }>(
    admin,
    '/api/admin/services'
  );

  const [search, setSearch] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState('');

  const replace = (updated: AdminTest) =>
    setData((current) => ({
      ...current,
      services: current.services.map((item) => (item._id === updated._id ? updated : item)),
    }));

  const toggle = async (test: AdminTest, concern: Concern) => {
    const current = test.concerns ?? [];
    const concerns = current.includes(concern)
      ? current.filter((item) => item !== concern)
      : [...current, concern];

    setSavingId(test._id);
    setSaveError('');
    // Shown at once, and put back if saving fails.
    replace({ ...test, concerns });

    try {
      const result = await authFetch<{ service: AdminTest }>(
        admin,
        `/api/admin/services/${test._id}`,
        { method: 'PATCH', body: JSON.stringify({ concerns }) }
      );

      replace(result.service);
    } catch (error) {
      replace(test);
      setSaveError(`${test.name}: ${errorMessage(error, 'Could not save')}`);
    }

    setSavingId(null);
  };

  const query = search.trim().toLowerCase();

  const shown = (data?.services ?? []).filter(
    (test) =>
      test.name.toLowerCase().includes(query) || test.category.toLowerCase().includes(query)
  );

  const untagged = (data?.services ?? []).filter(
    (test) => test.isActive && !test.concerns?.length
  ).length;

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <PageHeading
        title="Test catalogue"
        description="Tick the categories each test appears under on the home screen. A test can be in several. Changes save straight away."
      />

      <SearchBar
        value={search}
        onChangeText={setSearch}
        onSubmit={() => {}}
        onClear={() => setSearch('')}
        label="Search tests"
        placeholder="Search tests"
      />

      {!data ? (
        <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />
      ) : (
        <>
          <ErrorText message={saveError || error} />

          {untagged > 0 && (
            <Text className="text-sm text-orange-700">
              {untagged === 1 ? '1 test has' : `${untagged} tests have`} no category, so customers
              can only find {untagged === 1 ? 'it' : 'them'} by searching.
            </Text>
          )}

          {shown.length === 0 && (
            <EmptyText message={query ? `No tests match "${search.trim()}".` : 'No tests yet.'} />
          )}

          {shown.map((test) => (
            <View key={test._id} className="gap-3 rounded-xl bg-white p-4 shadow-sm">
              <View className="gap-0.5">
                <Text className="text-base font-semibold text-gray-900">{test.name}</Text>
                <Text className="text-sm text-gray-500">
                  {test.category}
                  {test.isActive ? '' : ' · Hidden from centres'}
                </Text>
              </View>

              <View className="flex-row flex-wrap gap-2">
                {CONCERNS.map((concern) => (
                  <ConcernBox
                    key={concern}
                    label={CONCERN_INFO[concern].label}
                    checked={test.concerns?.includes(concern) ?? false}
                    disabled={savingId !== null}
                    onPress={() => toggle(test, concern)}
                  />
                ))}
              </View>
            </View>
          ))}
        </>
      )}
    </Page>
  );
}

export default adminScreen(AdminTests);
