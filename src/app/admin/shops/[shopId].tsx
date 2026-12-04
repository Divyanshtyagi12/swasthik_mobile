import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { adminScreen, useAdminUser } from '@/components/admin/admin-provider';
import { DocumentList } from '@/components/partner/shop-documents';
import { LocationPicker } from '@/components/shops/location-picker';
import { Badge } from '@/components/ui/badge';
import { Button, type ButtonVariant } from '@/components/ui/button';
import { ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { Detail, PageHeading, Section } from '@/components/ui/section';
import { TextField } from '@/components/ui/text-field';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthData } from '@/lib/auth/useAuthData';
import { confirm } from '@/lib/confirm';
import { errorMessage } from '@/lib/errorMessage';
import { formatRupees } from '@/lib/format';
import { hasCoordinates } from '@/lib/geo/distance';
import { discountedPrice } from '@/lib/shops/price';
import { AdminShop } from '@/types/adminShop';
import {
  BUSINESS_TYPE_LABELS,
  SHOP_STATUS_LABELS,
  SHOP_STATUS_STYLES,
  ShopDocumentRecord,
  ShopServiceRecord,
  ShopStatus,
} from '@/types/shop';

interface AdminShopResponse {
  shop: AdminShop;
  services: ShopServiceRecord[];
  documents: ShopDocumentRecord[];
}

type Action = 'start_review' | 'approve' | 'reject' | 'suspend' | 'reinstate';

// Mirrors REVIEW_ACTIONS in the API's lib/shops/shopRules.ts, which enforces it.
const ACTIONS_BY_STATUS: Partial<Record<ShopStatus, Action[]>> = {
  pending: ['start_review', 'approve', 'reject'],
  under_review: ['approve', 'reject'],
  approved: ['suspend'],
  suspended: ['reinstate'],
};

const ACTIONS: Record<Action, { label: string; variant: ButtonVariant }> = {
  start_review: { label: 'Start review', variant: 'primary' },
  approve: { label: 'Approve', variant: 'success' },
  reject: { label: 'Request changes', variant: 'danger' },
  suspend: { label: 'Suspend', variant: 'warning' },
  reinstate: { label: 'Reinstate', variant: 'success' },
};

function Decision({
  shop,
  onReviewed,
}: {
  shop: AdminShop;
  onReviewed: (shop: AdminShop) => void;
}) {
  const user = useAdminUser();

  const [note, setNote] = useState('');
  const [acting, setActing] = useState<Action | null>(null);
  const [error, setError] = useState('');

  const actions = ACTIONS_BY_STATUS[shop.status];

  if (!actions) {
    return null;
  }

  const act = async (action: Action) => {
    if (action === 'reject' && !note.trim()) {
      setError('Write a note telling the owner what needs to change');
      return;
    }

    const warning =
      action === 'approve'
        ? `Approve ${shop.name}? It will be shown to customers straight away.`
        : action === 'suspend'
          ? `Suspend ${shop.name}? It will be hidden from customers.`
          : null;

    if (warning && !(await confirm(warning, ACTIONS[action].label))) {
      return;
    }

    setActing(action);
    setError('');

    try {
      const result = await authFetch<{ shop: AdminShop }>(
        user,
        `/api/admin/shops/${shop._id}/review`,
        { method: 'POST', body: JSON.stringify({ action, note }) }
      );

      onReviewed(result.shop);
      setNote('');
    } catch (error) {
      setError(errorMessage(error, 'Action failed'));
    }

    setActing(null);
  };

  return (
    <Section title="Decision">
      <TextField
        label="Note to the owner"
        hint="required when requesting changes"
        value={note}
        onChangeText={setNote}
        maxLength={1000}
        multiline
      />
      <ErrorText message={error} />
      <View className="flex-row flex-wrap gap-3">
        {actions.map((action) => (
          <Button
            key={action}
            variant={ACTIONS[action].variant}
            title={acting === action ? 'Saving...' : ACTIONS[action].label}
            disabled={acting !== null}
            onPress={() => act(action)}
          />
        ))}
      </View>
    </Section>
  );
}

function AdminShopReview() {
  const { shopId } = useLocalSearchParams<{ shopId: string }>();

  const user = useAdminUser();

  const { data, error, refreshing, reload, setData } = useAuthData<AdminShopResponse>(
    user,
    `/api/admin/shops/${encodeURIComponent(shopId)}`
  );

  if (!data) {
    return <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />;
  }

  const { shop, services, documents } = data;
  const { address, ownerId: owner } = shop;

  // Updates return the owner as an id only, so keep the one already loaded.
  const updateShop = (updated: AdminShop) =>
    setData((current) => ({
      ...current,
      shop: { ...updated, ownerId: current.shop.ownerId },
    }));

  return (
    <Page refreshing={refreshing} onRefresh={reload}>
      <View className="gap-2">
        <PageHeading title={shop.name} />
        <Badge
          label={SHOP_STATUS_LABELS[shop.status]}
          className={SHOP_STATUS_STYLES[shop.status]}
        />
      </View>

      <ErrorText message={error} />

      {shop.reviewNote ? (
        <Section title="Last note to owner">
          <Text className="text-sm text-gray-700">{shop.reviewNote}</Text>
        </Section>
      ) : null}

      <Section title="Centre">
        <View className="flex-row flex-wrap gap-4">
          <Detail
            label="Business type"
            value={shop.businessType && BUSINESS_TYPE_LABELS[shop.businessType]}
          />
          <Detail label="Contact number" value={shop.phoneNumber} />
          <Detail label="Email" value={shop.email} />
          <Detail label="Home sample collection" value={shop.homeCollection ? 'Yes' : 'No'} />
          <Detail
            label="Address"
            value={`${address.addressLine}, ${address.city}, ${address.state} - ${address.pincode}`}
          />
          <Detail label="About" value={shop.description} />
        </View>
      </Section>

      <Section title="Map location">
        <Text className="text-sm text-gray-600">
          {hasCoordinates(address)
            ? 'Check the pin matches the address above. You can correct it here.'
            : "No pin set yet, so customers can't see how far away this centre is."}
        </Text>
        <LocationPicker
          key={`${address.latitude} ${address.longitude}`}
          value={address}
          editable
          onSave={async (coordinates) => {
            const result = await authFetch<{ shop: AdminShop }>(
              user,
              `/api/admin/shops/${shop._id}/location`,
              { method: 'PUT', body: JSON.stringify(coordinates) }
            );

            updateShop(result.shop);
          }}
        />
      </Section>

      <Section title="Owner and registration">
        <View className="flex-row flex-wrap gap-4">
          <Detail label="Owner name" value={shop.ownerName} />
          <Detail
            label="Account"
            value={
              owner && [owner.name, owner.email, owner.phoneNumber].filter(Boolean).join(' · ')
            }
          />
          <Detail label="Business registration number" value={shop.registrationNumber} />
          <Detail label="Lab registration / licence number" value={shop.licenceNumber} />
          <Detail label="Quality accreditation" value={shop.accreditation} />
        </View>
      </Section>

      <Section title="Documents">
        <DocumentList user={user} documents={documents} />
      </Section>

      <Section title="Tests and prices">
        {services.length === 0 && <Text className="text-sm text-gray-600">No tests added.</Text>}

        {services.map((service) => (
          <View
            key={service._id}
            className="flex-row items-start justify-between gap-3 rounded-lg border border-gray-200 p-3">
            <View className="flex-1">
              <Text className="text-sm font-medium text-gray-900">{service.serviceId.name}</Text>
              <Text className="text-sm text-gray-600">
                {service.durationMinutes} minutes
                {service.isAvailable ? '' : ' · Unavailable'}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-sm font-semibold text-gray-900">
                {formatRupees(discountedPrice(service.price, service.discountPercentage))}
              </Text>
              {service.discountPercentage ? (
                <Text className="text-xs text-gray-600">
                  {formatRupees(service.price)} less {service.discountPercentage}%
                </Text>
              ) : null}
            </View>
          </View>
        ))}
      </Section>

      <Decision shop={shop} onReviewed={updateShop} />
    </Page>
  );
}

export default adminScreen(AdminShopReview);
