import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { Section } from '@/components/ui/section';
import { TextField } from '@/components/ui/text-field';
import { loadHomeAddress } from '@/lib/shops/savedHomeAddress';
import { HomeAddress } from '@/types/booking';

/*
 * Where the collector should come. Fills in the address used last time.
 */

export function HomeAddressForm({
  value,
  onChange,
  served,
  disabled,
}: {
  value: HomeAddress;
  onChange: (address: HomeAddress) => void;
  // PIN codes the centre collects in.
  served: string[];
  disabled: boolean;
}) {
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    let cancelled = false;

    loadHomeAddress().then((saved) => {
      if (saved && !cancelled) {
        onChange(saved);
        setFilled(true);
      }
    });

    return () => {
      cancelled = true;
    };
    // Only once, when the form opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (change: Partial<HomeAddress>) => onChange({ ...value, ...change });

  const pincode = value.pincode.trim();
  const outside = /^\d{6}$/.test(pincode) && !served.includes(pincode);

  return (
    <Section title="Address for sample collection">
      {filled && (
        <Text className="text-sm text-gray-600">Filled in from your last home collection.</Text>
      )}

      <TextField
        label="House number, building and street"
        autoComplete="street-address"
        editable={!disabled}
        value={value.addressLine}
        onChangeText={(addressLine) => set({ addressLine })}
      />

      <TextField
        label="Landmark"
        hint="optional"
        placeholder="e.g. near the temple"
        editable={!disabled}
        value={value.landmark ?? ''}
        onChangeText={(landmark) => set({ landmark })}
      />

      <View className="flex-row flex-wrap gap-3">
        <TextField
          label="PIN code"
          className="min-w-36 flex-1"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          editable={!disabled}
          value={value.pincode}
          onChangeText={(text) => set({ pincode: text.replace(/\D/g, '') })}
        />
        <TextField
          label="Mobile number"
          className="min-w-48 flex-1"
          inputMode="tel"
          autoComplete="tel"
          editable={!disabled}
          value={value.phoneNumber}
          onChangeText={(phoneNumber) => set({ phoneNumber })}
        />
      </View>

      <Text className={`text-sm ${outside ? 'text-red-600' : 'text-gray-600'}`}>
        {outside ? `Not covered. ` : ''}This centre collects in PIN code {served.join(', ')}.
      </Text>
    </Section>
  );
}
