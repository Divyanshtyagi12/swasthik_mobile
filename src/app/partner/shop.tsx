import { Text } from 'react-native';

import { ownerScreen, useOwnerShop } from '@/components/partner/partner-provider';
import { ShopDetailsForm, ShopDetailsPayload } from '@/components/partner/shop-details-form';
import { ShopDocuments } from '@/components/partner/shop-documents';
import { LocationPicker } from '@/components/shops/location-picker';
import { Page } from '@/components/ui/page';
import { PageHeading, Section } from '@/components/ui/section';
import { authFetch } from '@/lib/auth/authFetch';
import { Coordinates, hasCoordinates } from '@/lib/geo/distance';
import { OWNER_EDITABLE } from '@/lib/shops/ownerEditable';
import { ShopRecord } from '@/types/shop';

function PartnerShop() {
  const { user, shop, setShop } = useOwnerShop();

  const editable = OWNER_EDITABLE.includes(shop.status);

  // A live shop without a pin may add one; see the API's location route.
  const locationEditable = editable || !hasCoordinates(shop.address);

  const save = async (payload: ShopDetailsPayload) => {
    const result = await authFetch<{ shop: ShopRecord }>(user, '/api/partner/shop', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });

    setShop(result.shop);
  };

  const saveLocation = async (coordinates: Coordinates) => {
    const result = await authFetch<{ shop: ShopRecord }>(user, '/api/partner/shop/location', {
      method: 'PUT',
      body: JSON.stringify(coordinates),
    });

    setShop(result.shop);
  };

  return (
    <Page>
      <PageHeading
        title="My Shop"
        description={
          editable
            ? "Keep your centre's details and verification documents up to date before you submit."
            : 'Your details and documents are locked while your application is reviewed or live. Contact Swasthik support to change them.'
        }
      />

      <Section title="Centre details">
        <ShopDetailsForm
          // Starts again when the status changes, so it shows what was saved.
          key={shop.status}
          shop={shop}
          readOnly={!editable}
          saveLabel="Save details"
          onSave={save}
        />
      </Section>

      <Section title="Map location">
        {!locationEditable && (
          <Text className="text-sm text-gray-600">
            Your map location is locked. Contact Swasthik support to change it.
          </Text>
        )}
        <LocationPicker
          key={`${shop.address.latitude} ${shop.address.longitude}`}
          value={shop.address}
          editable={locationEditable}
          onSave={saveLocation}
        />
      </Section>

      <Section title="Verification documents">
        <ShopDocuments editable={editable} />
      </Section>
    </Page>
  );
}

export default ownerScreen(PartnerShop);
