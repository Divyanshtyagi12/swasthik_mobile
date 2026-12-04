import { type Href, Link, router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { ownerScreen, useOwnerShop } from '@/components/partner/partner-provider';
import { StatusBanner } from '@/components/partner/status-banner';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading, Section } from '@/components/ui/section';
import { StatLink } from '@/components/ui/stat-link';
import { authFetch } from '@/lib/auth/authFetch';
import { errorMessage } from '@/lib/errorMessage';
import { hasCoordinates } from '@/lib/geo/distance';
import { OWNER_EDITABLE } from '@/lib/shops/ownerEditable';
import { ShopRecord } from '@/types/shop';

function PartnerDashboard() {
  const { user, shop, setShop, services, documents, pendingBookings, refreshing, reload } =
    useOwnerShop();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const availableTests = services.filter((service) => service.isAvailable);

  const checklist: { label: string; done: boolean; href: Href }[] = [
    { label: 'Centre details', done: true, href: '/partner/shop' },
    { label: 'Map location', done: hasCoordinates(shop.address), href: '/partner/shop' },
    {
      label: 'At least one verification document',
      done: documents.length > 0,
      href: '/partner/shop',
    },
    {
      label: 'At least one test with its price',
      done: availableTests.length > 0,
      href: '/partner/tests',
    },
  ];

  const ready = checklist.every((item) => item.done);

  const resubmitting = shop.status === 'rejected';

  const submit = async () => {
    setSubmitting(true);
    setError('');

    try {
      const result = await authFetch<{ shop: ShopRecord }>(user, '/api/partner/shop/submit', {
        method: 'POST',
      });

      setShop(result.shop);
    } catch (error) {
      setError(errorMessage(error, 'Failed to submit'));
    }

    setSubmitting(false);
  };

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <PageHeading title="Dashboard" />

      <StatusBanner status={shop.status} reviewNote={shop.reviewNote} />

      <View className="flex-row flex-wrap gap-3">
        <StatLink
          label="Bookings to confirm"
          value={pendingBookings}
          href="/partner/bookings"
          highlight={pendingBookings > 0}
        />
        <StatLink label="Tests available" value={availableTests.length} href="/partner/tests" />
        <StatLink label="Documents uploaded" value={documents.length} href="/partner/shop" />
        <StatLink
          label="Home collection"
          value={shop.homeCollection ? 'Yes' : 'No'}
          href="/partner/shop"
        />
      </View>

      {OWNER_EDITABLE.includes(shop.status) && (
        <Section title={resubmitting ? 'Fix and resubmit' : 'Submit your application'}>
          {checklist.map((item) => (
            <View key={item.label} className="flex-row items-center gap-3">
              <Text
                accessibilityLabel={item.done ? 'Done' : 'Not done'}
                className={`w-5 text-center text-base ${item.done ? 'text-green-700' : 'text-gray-400'}`}>
                {item.done ? '✓' : '○'}
              </Text>
              <Text className="shrink text-sm text-gray-900">{item.label}</Text>
              {!item.done && (
                <Link
                  href={item.href}
                  accessibilityLabel={`Add: ${item.label}`}
                  className="px-2 py-3 text-sm font-medium text-blue-600 underline">
                  Add
                </Link>
              )}
            </View>
          ))}

          <Text className="text-sm text-gray-600">
            Once submitted, your details and documents can&apos;t be changed while they are being
            reviewed.
          </Text>

          <Button
            variant="success"
            title={
              submitting
                ? 'Submitting...'
                : resubmitting
                  ? 'Resubmit for review'
                  : 'Submit for review'
            }
            disabled={submitting || !ready}
            onPress={submit}
          />
          <ErrorText message={error} />
        </Section>
      )}

      {shop.status === 'approved' && (
        <Section title="You're live">
          <Text className="text-sm text-gray-700">
            Customers can find {shop.name} and book your tests. Keep your prices current on My
            Tests.
          </Text>
          <Button
            variant="secondary"
            title="See how customers find you"
            onPress={() => router.dismissTo('/')}
          />
        </Section>
      )}
    </Page>
  );
}

export default ownerScreen(PartnerDashboard);
