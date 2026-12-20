import { Image } from 'expo-image';
import { type ReactElement, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  type TextInputInstance,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConcernGrid } from '@/components/home/concern-grid';
import { HomeCollectionFilter } from '@/components/home/home-collection-filter';
import { PromoCarousel } from '@/components/home/promo-carousel';
import { LocationBar } from '@/components/shops/location-bar';
import { ShopCard, ShopCardSkeleton } from '@/components/shops/shop-card';
import { Button } from '@/components/ui/button';
import { SearchBar } from '@/components/ui/search-bar';
import { Pulse } from '@/components/ui/skeleton';
import { type Concern, concernsIn } from '@/lib/catalogue/concerns';
import { useCustomerLocation } from '@/lib/geo/useCustomerLocation';
import { useShopSearch } from '@/lib/shops/useShopSearch';
import { PublicShop } from '@/types/publicShop';

// Wider than this, the popular tests wrap instead of scrolling sideways.
const WIDE = 768;

const plural =(count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const columns = width >= 1024 ? 3 : width >= 768 ? 2 : 1;

  // What's in the box, and what was last searched for. Searching waits
  // until typing pauses, so each keystroke isn't a request.
  const [query, setQuery] = useState('');
  const [searchedFor, setSearchedFor] = useState('');

  const searchBox = useRef<TextInputInstance>(null);

  const list = useRef<FlatList<PublicShop>>(null);

  // Where the home collection filter sits in the list, to scroll to it.
  const filterY = useRef(0);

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

  // Only centres with home collection, and only tests they collect at home.
  const [homeOnly, setHomeOnly] = useState(false);

  const allShops = results?.shops ?? [];

  const homeCentres = allShops.filter((shop) => shop.homeCollection).length;

  const shops = homeOnly
    ? allShops.flatMap((shop) => {
        const services = shop.homeCollection
          ? shop.services.filter((service) => service.homeCollection !== false)
          : [];

        return services.length > 0 ? [{ ...shop, services }] : [];
      })
    : allShops;
  const popular = results?.popular ?? [];
  const resultsFor = results?.query ?? '';

  const searching = query.trim().length > 0;

  // Still waiting for the results of what's in the box.
  const updating = results !== null && query.trim() !== resultsFor;

  // The categories any centre has a test for. Worked out from the full
  // list, and kept while a search is showing fewer centres.
  const [concerns, setConcerns] = useState<Concern[]>([]);

  if (results && results.query === '') {
    const found = concernsIn(
      results.shops.flatMap((shop) => shop.services.map((service) => service.serviceId ?? {}))
    );

    if (found.join() !== concerns.join()) {
      setConcerns(found);
    }
  }

  const testCount = shops.reduce((total, shop) => total + shop.services.length, 0);

  const summary = updating
    ? 'Searching...'
    : `${plural(testCount, 'test')} at ${plural(shops.length, 'centre')} for "${resultsFor}"`;

  const popularChips = popular.map((name) => (
    <Pressable
      key={name}
      role="button"
      accessibilityLabel={`Search for ${name}`}
      onPress={() => search(name)}
      className="min-h-11 justify-center rounded-full border border-gray-300 bg-white px-4 active:border-blue-600">
      <Text className="text-sm text-gray-900">{name}</Text>
    </Pressable>
  ));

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
        ref={searchBox}
        value={query}
        onChangeText={setQuery}
        onSubmit={() => search(query)}
        onClear={() => search('')}
        label="Search tests or centres"
        placeholder="Search tests, centres or area"
      />

      {/* Hidden while searching, so the results come first. */}
      {!searching && (
        <PromoCarousel
          onFindTest={() => searchBox.current?.focus()}
          onSearch={search}
          homeCollection={homeCentres > 0}
          onHomeCollection={() => {
            setHomeOnly(true);
            list.current?.scrollToOffset({ offset: filterY.current, animated: true });
          }}
        />
      )}

      {!searching && <ConcernGrid concerns={concerns} />}

      {!searching && popular.length > 0 && (
        <View className="gap-2">
          <Text className="text-sm font-medium text-gray-600">Popular tests</Text>

          {width >= WIDE ? (
            <View className="flex-row flex-wrap gap-2">{popularChips}</View>
          ) : (
            // One row to swipe through, running to the screen's edges.
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              className="-mx-4"
              contentContainerClassName="gap-2 px-4">
              {popularChips}
            </ScrollView>
          )}
        </View>
      )}

      {(homeCentres > 0 || homeOnly) && (
        <View
          onLayout={(event) => {
            filterY.current = event.nativeEvent.layout.y;
          }}>
          <HomeCollectionFilter value={homeOnly} onChange={setHomeOnly} centres={homeCentres} />
        </View>
      )}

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
    // Placeholder cards in the same grid the centres will fill.
    empty = (
      <Pulse>
        <View className="flex-row flex-wrap">
          {Array.from({ length: columns === 1 ? 2 : columns }, (_, card) => (
            <View key={card} style={{ width: `${100 / columns}%` }} className="p-3">
              <ShopCardSkeleton />
            </View>
          ))}
        </View>
      </Pulse>
    );
  } else if (error === '' && !updating) {
    empty = (
      <View className="mx-3 items-center rounded-xl bg-white p-8 shadow-sm">
        {homeOnly && allShops.length > 0 ? (
          <>
            <Text className="text-center text-base font-semibold text-gray-900">
              No home collection {resultsFor ? `for "${resultsFor}"` : 'yet'}
            </Text>
            <Text className="mb-4 mt-1 text-center text-sm text-gray-600">
              These tests need a visit to the centre.
            </Text>
            <Button title="Show centre visits too" onPress={() => setHomeOnly(false)} />
          </>
        ) : resultsFor ? (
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
      ref={list}
      // The number of columns can't change on an existing list.
      key={columns}
      numColumns={columns}
      data={shops}
      keyExtractor={(shop) => shop._id}
      renderItem={({ item }) => (
        <View style={{ width: `${100 / columns}%` }} className="p-3">
          <ShopCard shop={item} hasLocation={location !== null} atHome={homeOnly} />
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
