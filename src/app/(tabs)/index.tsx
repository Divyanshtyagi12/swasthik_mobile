import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { type ReactElement, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LocationBar } from '@/components/shops/location-bar';
import { ShopCard } from '@/components/shops/shop-card';
import { Button } from '@/components/ui/button';
import { SearchBar } from '@/components/ui/search-bar';
import { useCustomerLocation } from '@/lib/geo/useCustomerLocation';
import { useShopSearch } from '@/lib/shops/useShopSearch';

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const columns = width >= 1024 ? 3 : width >= 768 ? 2 : 1;

  // What's in the box, and what was last searched for. Searching waits
  // until typing pauses, so each keystroke isn't a request.
  const [query, setQuery] = useState('');
  const [searchedFor, setSearchedFor] = useState('');

  const {
    ready,
    location,
    locating,
    error: locationError,
    locate,
    clear: clearLocation,
  } = useCustomerLocation();

  const { results, error, refreshing, reload } = useShopSearch(searchedFor, location, ready);

  useEffect(() => {
    const timer = setTimeout(() => setSearchedFor(query.trim()), 300);

    return () => clearTimeout(timer);
  }, [query]);

  const search = (text: string) => {
    setQuery(text);
    setSearchedFor(text.trim());
  };

  const shops = results?.shops ?? [];
  const popular = results?.popular ?? [];
  const resultsFor = results?.query ?? '';

  const searching = query.trim().length > 0;

  // Still waiting for the results of what's in the box.
  const updating = results !== null && query.trim() !== resultsFor;

  const testCount = shops.reduce((total, shop) => total + shop.services.length, 0);

  const summary = updating
    ? 'Searching...'
    : `${plural(testCount, 'test')} at ${plural(shops.length, 'centre')} for "${resultsFor}"`;

  const header = (
    <View className="gap-4 px-3 pb-3">
      <View className="gap-1">
        <View className="flex-row items-center gap-2">
          <Text role="heading" className="shrink text-3xl font-bold text-gray-900">
            Healthcare Services
          </Text>
          <Image
            source={require("@/assets/images/swasthik-stethoscope.svg")}                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
            style={{ width: 36, height: 36 }}
            contentFit="contain"
            // Only decoration, so screen readers skip it.
            alt=""
            accessible={false}
          />
        </View>
        <Text className="text-base text-gray-600">
          Find healthcare services from trusted providers.
        </Text>
      </View>

      <SearchBar
        value={query}
        onChangeText={setQuery}
        onSubmit={() => search(query)}
        onClear={() => search('')}
        label="Search tests or centres"
        placeholder="Search tests, centres or area"
      />

      {!searching && popular.length > 0 && (
        <View className="flex-row flex-wrap items-center gap-2">
          <Text className="text-sm font-medium text-gray-600">Popular tests:</Text>

          {popular.map((name) => (
            <Pressable
              key={name}
              role="button"
              accessibilityLabel={`Search for ${name}`}
              onPress={() => search(name)}
              className="min-h-11 justify-center rounded-full border border-gray-300 bg-white px-4 active:border-blue-600">
              <Text className="text-sm text-gray-900">{name}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* A link, so it works on the website before the page's code has loaded. */}
      <Link
        href="/compare"
        className="self-start overflow-hidden rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-900">
        Compare test prices
      </Link>

      <LocationBar
        hasLocation={location !== null}
        locating={locating}
        error={locationError}
        onLocate={locate}
        onClear={clearLocation}
      />

      {error !== '' && (
        <View className="items-start gap-3 rounded-xl bg-white p-4 shadow-sm">
          <Text role="alert" className="text-sm text-red-600">
            {error}
          </Text>
          <Button
            variant="secondary"
            title={refreshing ? 'Trying again...' : 'Try again'}
            onPress={reload}
            disabled={refreshing}
          />
        </View>
      )}

      {error === '' && (updating || (resultsFor !== '' && shops.length > 0)) && (
        <Text aria-live="polite" className="text-sm text-gray-700">
          {summary}
        </Text>
      )}
    </View>
  );

  let empty: ReactElement | undefined;

  if (error === '' && results === null) {
    empty = (
      <View className="items-center gap-3 p-8">
        <ActivityIndicator color="#2563eb" />
        <Text className="text-base text-gray-600">Loading healthcare providers...</Text>
      </View>
    );
  } else if (error === '' && !updating) {
    empty = (
      <View className="mx-3 items-center rounded-xl bg-white p-8 shadow-sm">
        {resultsFor ? (
          <>
            <Text className="text-center text-base font-semibold text-gray-900">
              No tests or centres match &quot;{resultsFor}&quot;
            </Text>
            <Text className="mb-4 mt-1 text-center text-sm text-gray-600">
              Check the spelling, or try a shorter word like &quot;sugar&quot; or
              &quot;thyroid&quot;.
            </Text>
            <Button title="Show all centres" onPress={() => search('')} />
          </>
        ) : (
          <Text className="text-center text-base text-gray-600">
            No centres are available yet. Please check back soon.
          </Text>
        )}
      </View>
    );
  }

  return (
    <FlatList
      // The number of columns can't change on an existing list.
      key={columns}
      numColumns={columns}
      data={shops}
      keyExtractor={(shop) => shop._id}
      renderItem={({ item }) => (
        <View style={{ width: `${100 / columns}%` }} className="p-3">
          <ShopCard shop={item} hasLocation={location !== null} />
        </View>
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}
      keyboardShouldPersistTaps="handled"
      className="flex-1 bg-gray-50"
      contentContainerClassName="mx-auto w-full max-w-6xl px-1 pt-5"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
    />
  );
}
