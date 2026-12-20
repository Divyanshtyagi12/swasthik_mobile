import { useState } from 'react';
import { Switch, Text, View } from 'react-native';

import { useOwnerShop } from '@/components/partner/partner-provider';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ErrorText } from '@/components/ui/feedback';
import { Section } from '@/components/ui/section';
import { TextField } from '@/components/ui/text-field';
import { authFetch } from '@/lib/auth/authFetch';
import { errorMessage } from '@/lib/errorMessage';
import { formatTime } from '@/lib/format';
import { describeDays, describeHomeFee, describeHours } from '@/lib/shops/homeVisit';
import { HOME_SLOTS, homeVisitOrDefault, WEEKDAY_LABELS } from '@/types/homeVisit';
import { ShopRecord } from '@/types/shop';

// Monday first, as owners think of the week.
const WEEK = [1, 2, 3, 4, 5, 6, 0];

// What the owner types. The API turns the text into numbers and lists.
interface Draft {
  enabled: boolean;
  fee: string;
  freeAbove: string;
  days: number[];
  slots: string[];
  perSlot: string;
  pincodes: string;
}

function toDraft(shop: ShopRecord): Draft {
  const homeVisit = homeVisitOrDefault(shop.homeVisit);

  return {
    enabled: shop.homeCollection,
    fee: String(homeVisit.fee),
    freeAbove: homeVisit.freeAbove ? String(homeVisit.freeAbove) : '',
    days: homeVisit.days,
    slots: homeVisit.slots,
    perSlot: String(homeVisit.perSlot),
    // A new setup starts with the centre's own PIN code.
    pincodes: (homeVisit.pincodes.length ? homeVisit.pincodes : [shop.address.pincode]).join(
      ', '
    ),
  };
}

const toggled = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((value) => value !== item) : [...list, item];

export function HomeCollectionSettings() {
  const { user, shop, setShop } = useOwnerShop();

  const saved = toDraft(shop);

  const [draft, setDraft] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const changed = JSON.stringify(draft) !== JSON.stringify(saved);

  const update = (change: Partial<Draft>) => {
    setDraft({ ...draft, ...change });
    setDone(false);
  };

  const save = async () => {
    setSaving(true);
    setError('');

    try {
      const result = await authFetch<{ shop: ShopRecord }>(
        user,
        '/api/partner/shop/home-collection',
        {
          method: 'PATCH',
          body: JSON.stringify({
            ...draft,
            fee: draft.fee.trim() || '0',
            freeAbove: draft.freeAbove.trim() || '0',
          }),
        }
      );

      setShop(result.shop);
      setDraft(toDraft(result.shop));
      setDone(true);
    } catch (error) {
      setError(errorMessage(error, 'Failed to save'));
    }

    setSaving(false);
  };

  const homeVisit = homeVisitOrDefault(shop.homeVisit);

  return (
    <Section title="Home sample collection">
      <Text className="text-sm text-gray-600">
        Customers can book a collector to visit their home. Set the days, times and areas your
        staff can cover. You can change these whenever you need to.
      </Text>

      <View className="flex-row items-center gap-3">
        <Switch
          accessibilityLabel="Offer home sample collection"
          value={draft.enabled}
          disabled={saving}
          onValueChange={(enabled) => update({ enabled })}
        />
        <Text className="shrink text-base font-medium text-gray-900">
          Offer home sample collection
        </Text>
      </View>

      {draft.enabled && (
        <>
          <View className="flex-row gap-3">
            <TextField
              label="Collection fee (₹)"
              hint="0 for free"
              className="flex-1"
              inputMode="decimal"
              editable={!saving}
              value={draft.fee}
              onChangeText={(fee) => update({ fee })}
            />
            <TextField
              label="Free above (₹)"
              hint="optional"
              className="flex-1"
              inputMode="decimal"
              editable={!saving}
              value={draft.freeAbove}
              onChangeText={(freeAbove) => update({ freeAbove })}
            />
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-gray-900">Days</Text>
            <View className="flex-row flex-wrap gap-2">
              {WEEK.map((day) => (
                <Checkbox
                  key={day}
                  label={WEEKDAY_LABELS[day]}
                  checked={draft.days.includes(day)}
                  disabled={saving}
                  onPress={() => update({ days: toggled(draft.days, day) })}
                />
              ))}
            </View>
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-gray-900">
              Visit times{' '}
              <Text className="font-normal text-gray-500">(when a collector can arrive)</Text>
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {HOME_SLOTS.map((slot) => (
                <Checkbox
                  key={slot}
                  label={formatTime(slot)}
                  checked={draft.slots.includes(slot)}
                  disabled={saving}
                  onPress={() => update({ slots: toggled(draft.slots, slot) })}
                />
              ))}
            </View>
          </View>

          <TextField
            label="Homes you can visit at the same time"
            hint="number of collectors"
            inputMode="numeric"
            editable={!saving}
            value={draft.perSlot}
            onChangeText={(perSlot) => update({ perSlot })}
          />

          <TextField
            label="PIN codes you cover"
            hint="separate with commas"
            placeholder="250001, 250002, 250004"
            inputMode="numeric"
            editable={!saving}
            value={draft.pincodes}
            onChangeText={(pincodes) => update({ pincodes })}
          />
        </>
      )}

      <ErrorText message={error} />

      {done && !changed && (
        <Text role="status" className="text-sm font-medium text-green-700">
          {shop.homeCollection
            ? `Saved. Customers see: ${describeHomeFee(homeVisit)} home collection, ${describeDays(
                homeVisit.days
              )}, ${describeHours(homeVisit.slots)}.`
            : 'Saved. Home collection is off.'}
        </Text>
      )}

      {changed && (
        <View className="flex-row flex-wrap gap-3">
          <Button title={saving ? 'Saving...' : 'Save'} disabled={saving} onPress={save} />
          <Button
            variant="secondary"
            title="Undo changes"
            disabled={saving}
            onPress={() => setDraft(saved)}
          />
        </View>
      )}
    </Section>
  );
}
