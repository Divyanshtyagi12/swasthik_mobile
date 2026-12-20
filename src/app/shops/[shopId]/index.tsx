import { router, Stack, useLocalSearchParams } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { type ReactNode, useState } from 'react';
import { Linking, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PackageCard } from '@/components/shops/package-card';
import { ServiceRow } from '@/components/shops/shop-card';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/chips';
import { Bone, Pulse } from '@/components/ui/skeleton';
import { distanceKm, formatDistance, googleDirectionsUrl, hasCoordinates } from '@/lib/geo/distance';
import { useCustomerLocation } from '@/lib/geo/useCustomerLocation';
import {
  describeDays,
  describeHomeFee,
  describeHours,
  homeCollectionBadge,
} from '@/lib/shops/homeVisit';
import { useShopProfile } from '@/lib/shops/useShopProfile';
import { homeVisitOrDefault, servedPincodes } from '@/types/homeVisit';
import { ShopProfile } from '@/types/publicShop';
import { BUSINESS_TYPE_LABELS } from '@/types/shop';

const ALL = 'all';

// "City Health Center" → "CH", for the round badge in place of a logo.
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="rounded-2xl bg-white p-5 shadow-sm">
      <Text role="heading" className="mb-3 text-lg font-semibold text-gray-900">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Action({
  label,
  icon,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  icon: SymbolViewProps['name'];
  onPress: () => void;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      role="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="min-h-16 flex-1 items-center justify-center gap-1 rounded-xl border border-gray-200 bg-white px-2 py-2 active:bg-gray-100">
      <SymbolView name={icon} tintColor="#2563eb" size={22} />
      <Text className="text-sm font-medium text-gray-900">{label}</Text>
    </Pressable>
  );
}

function ContactRow({
  icon,
  children,
  onPress,
  accessibilityLabel,
}: {
  icon: SymbolViewProps['name'];
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const content = (
    <>
      <SymbolView name={icon} tintColor="#6b7280" size={20} />
      <Text className={`flex-1 text-base ${onPress ? 'text-blue-700' : 'text-gray-700'}`}>
        {children}
      </Text>
    </>
  );

  return onPress ? (
    <Pressable
      role="link"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="min-h-11 flex-row items-center gap-3 rounded-lg active:bg-gray-50">
      {content}
    </Pressable>
  ) : (
    <View className="min-h-11 flex-row items-center gap-3">{content}</View>
  );
}

function ProfileSkeleton() {
  return (
    <Pulse>
      <View className="gap-4">
        <View className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <View className="h-24 bg-gray-200" />
          <View className="gap-3 p-5">
            <Bone className="-mt-14 h-20 w-20 rounded-full border-4 border-white" />
            <Bone className="h-7 w-2/3" />
            <Bone className="h-4 w-1/3" />
            <View className="mt-2 flex-row gap-3">
              <Bone className="h-16 flex-1 rounded-xl" />
              <Bone className="h-16 flex-1 rounded-xl" />
              <Bone className="h-16 flex-1 rounded-xl" />
            </View>
          </View>
        </View>
        <View className="gap-3 rounded-2xl bg-white p-5 shadow-sm">
          <Bone className="h-5 w-1/3" />
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-3/4" />
        </View>
      </View>
    </Pulse>
  );
}

function Profile({ shop }: { shop: ShopProfile }) {
  const { address } = shop;

  const { location } = useCustomerLocation();
  const [category, setCategory] = useState(ALL);

  const away =
    location && hasCoordinates(address) ? formatDistance(distanceKm(location, address)) : null;

  // Filters only when there's more than one kind of test.
  const categories = [
    ...new Set(shop.services.map((s) => s.serviceId.category).filter(Boolean)),
  ].sort();
  const options = [[ALL, 'All'] as const, ...categories.map((c) => [c, c] as const)];

  const shown =
    category === ALL
      ? shop.services
      : shop.services.filter((s) => s.serviceId.category === category);

  const packages = shop.packages ?? [];

  const homeVisit = homeVisitOrDefault(shop.homeVisit);

  // Tests that need the centre's machines, such as scans.
  const centreOnly = shop.services.filter((service) => service.homeCollection === false);

  const fullAddress = `${address.addressLine}, ${address.city}, ${address.state} - ${address.pincode}`;

  const share = () =>
    Share.share({
      message: `${shop.name}\n${fullAddress}\nPhone: ${shop.phoneNumber}\n\nBook tests on Swasthik.`,
    }).catch(() => {});

  return (
    <View className="gap-4">
      {/* The top of the page: banner, badge, name and quick actions. */}
      <View className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <View className="h-24 overflow-hidden bg-blue-600">
          <View className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-blue-500" />
          <View className="absolute -bottom-12 right-20 h-24 w-24 rounded-full bg-teal-400/40" />
        </View>

        <View className="px-5 pb-5">
          <View
            accessible={false}
            className="-mt-10 h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-blue-50">
            <Text className="text-2xl font-bold text-blue-700">{initials(shop.name)}</Text>
          </View>

          <Text role="heading" className="mt-3 text-2xl font-bold text-gray-900">
            {shop.name}
          </Text>

          <Text className="mt-1 text-sm text-gray-500">
            {[shop.businessType && BUSINESS_TYPE_LABELS[shop.businessType], address.city, away && `${away} away`]
              .filter(Boolean)
              .join(' · ')}
          </Text>

          <View className="mt-3 flex-row flex-wrap gap-2">
            <View className="rounded-full bg-blue-50 px-3 py-1">
              <Text className="text-xs font-medium text-blue-700">
                {shop.services.length} {shop.services.length === 1 ? 'test' : 'tests'}
              </Text>
            </View>

            {packages.length > 0 && (
              <View className="rounded-full bg-orange-50 px-3 py-1">
                <Text className="text-xs font-medium text-orange-700">
                  {packages.length} {packages.length === 1 ? 'offer' : 'offers'}
                </Text>
              </View>
            )}

            {shop.homeCollection && (
              <View className="rounded-full bg-teal-50 px-3 py-1">
                <Text className="text-xs font-medium text-teal-800">
                  🏠 {homeCollectionBadge(homeVisit)}
                </Text>
              </View>
            )}
          </View>

          <View className="mt-4 flex-row gap-3">
            <Action
              label="Call"
              icon={{ ios: 'phone.fill', android: 'call', web: 'call' }}
              accessibilityLabel={`Call ${shop.name}`}
              onPress={() => Linking.openURL(`tel:${shop.phoneNumber}`)}
            />
            {hasCoordinates(address) && (
              <Action
                label="Directions"
                icon={{ ios: 'map.fill', android: 'directions', web: 'directions' }}
                accessibilityLabel={`Directions to ${shop.name}`}
                onPress={() => Linking.openURL(googleDirectionsUrl(address))}
              />
            )}
            <Action
              label="Share"
              icon={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }}
              accessibilityLabel={`Share ${shop.name}`}
              onPress={share}
            />
          </View>
        </View>
      </View>

      {shop.description ? (
        <Section title="About">
          <Text className="text-base leading-6 text-gray-700">{shop.description}</Text>
        </Section>
      ) : null}

      {shop.homeCollection && (
        <Section title="Home sample collection">
          <Text className="mb-3 text-base text-gray-700">
            A collector from {shop.name} visits your home to take the sample. Choose &quot;Home
            sample collection&quot; when you book.
          </Text>

          <View className="gap-2">
            <ContactRow icon={{ ios: 'indianrupeesign.circle', android: 'currency_rupee', web: 'currency_rupee' }}>
              Collection fee: {describeHomeFee(homeVisit)}
            </ContactRow>
            <ContactRow icon={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}>
              {describeDays(homeVisit.days)}, {describeHours(homeVisit.slots)}
            </ContactRow>
            <ContactRow icon={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }}>
              PIN codes covered: {servedPincodes(homeVisit, address.pincode).join(', ')}
            </ContactRow>
          </View>

          {centreOnly.length > 0 && (
            <Text className="mt-3 text-sm text-gray-600">
              Needs a centre visit: {centreOnly.map((service) => service.serviceId.name).join(', ')}
            </Text>
          )}
        </Section>
      )}

      {packages.length > 0 && (
        <Section title="Packages & offers">
          <View className="gap-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} shopName={shop.name} />
            ))}
          </View>
        </Section>
      )}

      <Section title="Tests and prices">
        {shop.services.length === 0 ? (
          <Text className="text-base text-gray-600">
            This centre hasn&apos;t listed any tests yet. Call them to ask.
          </Text>
        ) : (
          <>
            {categories.length > 1 && (
              <View className="mb-2">
                <Chips options={options} value={category} onChange={setCategory} />
              </View>
            )}

            {shown.map((shopService) => (
              <ServiceRow key={shopService._id} shop={shop} shopService={shopService} />
            ))}
          </>
        )}
      </Section>

      <Section title="Contact and address">
        <ContactRow icon={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }}>
          {fullAddress}
        </ContactRow>

        <ContactRow
          icon={{ ios: 'phone', android: 'call', web: 'call' }}
          accessibilityLabel={`Call ${shop.phoneNumber}`}
          onPress={() => Linking.openURL(`tel:${shop.phoneNumber}`)}>
          {shop.phoneNumber}
        </ContactRow>

        {shop.email ? (
          <ContactRow
            icon={{ ios: 'envelope', android: 'mail', web: 'mail' }}
            accessibilityLabel={`Email ${shop.email}`}
            onPress={() => Linking.openURL(`mailto:${shop.email}`)}>
            {shop.email}
          </ContactRow>
        ) : null}
      </Section>
    </View>
  );
}

export default function ShopProfileScreen() {
  const { shopId } = useLocalSearchParams<{ shopId: string }>();

  const insets = useSafeAreaInsets();

  const { shop, error, loading, reload } = useShopProfile(shopId);

  return (
    <>
      <Stack.Screen options={{ title: shop?.name ?? 'Centre' }} />

      <ScrollView
        className="flex-1 bg-gray-50"
        contentContainerClassName="mx-auto w-full max-w-3xl p-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        {shop ? (
          <Profile shop={shop} />
        ) : loading ? (
          <ProfileSkeleton />
        ) : (
          <View className="items-center gap-4 rounded-2xl bg-white p-6 shadow-sm">
            <Text role="alert" className="text-center text-base text-red-600">
              {error}
            </Text>
            <Button title="Try again" onPress={reload} />
            <Button variant="link" title="See all centres" onPress={() => router.dismissTo('/')} />
          </View>
        )}
      </ScrollView>
    </>
  );
}
