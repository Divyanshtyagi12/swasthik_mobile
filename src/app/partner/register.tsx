import { Redirect, router } from 'expo-router';
import { Text, View } from 'react-native';

import { usePartner } from '@/components/partner/partner-provider';
import { ShopDetailsForm, ShopDetailsPayload } from '@/components/partner/shop-details-form';
import { Button } from '@/components/ui/button';
import { LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading, Section } from '@/components/ui/section';
import { authFetch } from '@/lib/auth/authFetch';
import { ShopRecord } from '@/types/shop';

const STEPS = [
  ['Create owner account', 'Log in with Google or your phone number.'],
  ['Enter centre details', 'Name, contact details, address and registration numbers.'],
  ['Upload documents', 'Business registration and any licence your state requires.'],
  ['Add tests and prices', 'Pick from the Swasthik test catalogue and set your prices.'],
  ['Submit for review', "Our team verifies your centre. We email you when it's live."],
];

export default function PartnerRegisterScreen() {
  const { user, shop, loading, error, refreshing, reload, setShop } = usePartner();

  if (loading) {
    return <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />;
  }

  // Also where a newly registered owner goes next, to upload documents.
  if (shop) {
    return <Redirect href="/partner/shop" />;
  }

  return (
    <Page>
      <PageHeading
        title="List your centre on Swasthik"
        description="Reach customers looking for diagnostic tests near them. Every centre is verified by our team before it is shown to customers."
      />

      <Section title="How it works">
        {STEPS.map(([title, text], index) => (
          <View key={title}>
            <Text className="text-sm font-semibold text-gray-900">
              {index + 1}. {title}
            </Text>
            <Text className="text-sm text-gray-600">{text}</Text>
          </View>
        ))}
      </Section>

      {user ? (
        <Section title="Centre details">
          <Text className="text-sm text-gray-600">
            You can change these until you submit your application.
          </Text>
          <ShopDetailsForm
            saveLabel="Create application"
            onSave={async (payload: ShopDetailsPayload) => {
              const result = await authFetch<{ shop: ShopRecord }>(user, '/api/partner/shop', {
                method: 'POST',
                body: JSON.stringify(payload),
              });

              setShop(result.shop);
            }}
          />
        </Section>
      ) : (
        <Section title="Create owner account">
          <Text className="text-sm text-gray-700">
            Log in or sign up to start your application. You can use the same account you book
            tests with.
          </Text>
          <Button
            title="Continue with Google or phone"
            onPress={() =>
              router.push({ pathname: '/login', params: { next: '/partner/register' } })
            }
          />
        </Section>
      )}
    </Page>
  );
}
