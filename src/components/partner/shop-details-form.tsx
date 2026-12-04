import { useState } from 'react';
import { Switch, Text, type TextInputProps, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/feedback';
import { Select } from '@/components/ui/select';
import { TextField } from '@/components/ui/text-field';
import { errorMessage } from '@/lib/errorMessage';
import { BUSINESS_TYPE_LABELS, BUSINESS_TYPES, BusinessType, ShopDetails } from '@/types/shop';

interface TextValues {
  name: string;
  ownerName: string;
  phoneNumber: string;
  email: string;
  description: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  registrationNumber: string;
  licenceNumber: string;
  accreditation: string;
}

const REQUIRED: [keyof TextValues, string][] = [
  ['name', 'the centre name'],
  ['ownerName', 'the owner name'],
  ['phoneNumber', 'the contact number'],
  ['addressLine', 'the full address'],
  ['city', 'the city'],
  ['state', 'the state'],
  ['pincode', 'the PIN code'],
  ['registrationNumber', 'the business registration number'],
];

const toTextValues = (shop?: ShopDetails): TextValues => ({
  name: shop?.name || '',
  ownerName: shop?.ownerName || '',
  phoneNumber: shop?.phoneNumber || '',
  email: shop?.email || '',
  description: shop?.description || '',
  addressLine: shop?.address.addressLine || '',
  city: shop?.address.city || '',
  state: shop?.address.state || '',
  pincode: shop?.address.pincode || '',
  registrationNumber: shop?.registrationNumber || '',
  licenceNumber: shop?.licenceNumber || '',
  accreditation: shop?.accreditation || '',
});

export interface ShopDetailsPayload extends Omit<
  TextValues,
  'addressLine' | 'city' | 'state' | 'pincode'
> {
  businessType: BusinessType;
  address: Pick<TextValues, 'addressLine' | 'city' | 'state' | 'pincode'>;
  homeCollection: boolean;
}

export function ShopDetailsForm({
  shop,
  readOnly = false,
  saveLabel,
  onSave,
}: {
  shop?: ShopDetails;
  readOnly?: boolean;
  saveLabel: string;
  onSave: (payload: ShopDetailsPayload) => Promise<void>;
}) {
  const [values, setValues] = useState(() => toTextValues(shop));
  const [businessType, setBusinessType] = useState<BusinessType | ''>(shop?.businessType || '');
  const [homeCollection, setHomeCollection] = useState(shop?.homeCollection || false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const disabled = readOnly || saving;

  const field = (name: keyof TextValues): TextInputProps => ({
    value: values[name],
    editable: !disabled,
    onChangeText: (text) => {
      setSaved(false);
      setValues((current) => ({ ...current, [name]: text }));
    },
  });

  // The API validates everything else.
  const save = async () => {
    setSaved(false);

    if (!businessType) {
      setError('Choose a business type');
      return;
    }

    const missing = REQUIRED.find(([name]) => !values[name].trim());

    if (missing) {
      setError(`Enter ${missing[1]}`);
      return;
    }

    setSaving(true);
    setError('');

    const { addressLine, city, state, pincode, ...rest } = values;

    try {
      await onSave({
        ...rest,
        businessType,
        address: { addressLine, city, state, pincode },
        homeCollection,
      });
      setSaved(true);
    } catch (error) {
      setError(errorMessage(error, 'Failed to save'));
    }

    setSaving(false);
  };

  return (
    <View className="gap-4">
      <Select
        label="Business type"
        options={BUSINESS_TYPES.map((type) => [type, BUSINESS_TYPE_LABELS[type]] as const)}
        value={businessType}
        disabled={disabled}
        onChange={(type) => {
          setSaved(false);
          setBusinessType(type);
        }}
      />
      <TextField label="Centre name" {...field('name')} />
      <TextField label="Owner name" autoComplete="name" {...field('ownerName')} />
      <TextField
        label="Contact number"
        inputMode="tel"
        autoComplete="tel"
        placeholder="10-digit mobile number"
        {...field('phoneNumber')}
      />
      <TextField
        label="Email"
        hint="we'll send review updates here"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        {...field('email')}
      />
      <TextField
        label="About your centre"
        hint="optional"
        multiline
        maxLength={1000}
        {...field('description')}
      />

      <Text role="heading" className="mt-2 text-base font-semibold text-gray-900">
        Address
      </Text>
      <TextField label="Full address" autoComplete="street-address" {...field('addressLine')} />
      <TextField label="City" {...field('city')} />
      <TextField label="State" {...field('state')} />
      <TextField
        label="PIN code"
        inputMode="numeric"
        autoComplete="postal-code"
        maxLength={6}
        {...field('pincode')}
      />

      <Text role="heading" className="mt-2 text-base font-semibold text-gray-900">
        Registration
      </Text>
      <TextField label="Business registration number" {...field('registrationNumber')} />
      <TextField
        label="Lab registration / licence number"
        hint="if applicable"
        {...field('licenceNumber')}
      />
      <TextField
        label="Quality accreditation"
        hint="optional, for example NABL"
        {...field('accreditation')}
      />

      <View className="flex-row items-center gap-3">
        <Switch
          accessibilityLabel="We offer home sample collection"
          value={homeCollection}
          disabled={disabled}
          onValueChange={(value) => {
            setSaved(false);
            setHomeCollection(value);
          }}
        />
        <Text className="shrink text-sm font-medium text-gray-900">
          We offer home sample collection
        </Text>
      </View>

      {!readOnly && (
        <>
          <ErrorText message={error} />
          <Button title={saving ? 'Saving...' : saveLabel} disabled={saving} onPress={save} />
          {saved && (
            <Text role="status" className="text-sm text-green-700">
              Saved
            </Text>
          )}
        </>
      )}
    </View>
  );
}
