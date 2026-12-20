import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { FieldLabel } from '@/components/ui/text-field';
import { todayInIndia } from '@/lib/dates';
import { formatDate } from '@/lib/format';

// A date as YYYY-MM-DD, picked from a calendar that opens below the field.
// min and max are included. With onClear, the date can be removed.
export function DateField({
  label,
  hint,
  value,
  onChange,
  onClear,
  min,
  max,
  disabled = false,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (date: string) => void;
  onClear?: () => void;
  min?: string;
  max?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);

  const today = todayInIndia();

  return (
    <View className="gap-1">
      <FieldLabel label={label} hint={hint} />

      <View className="flex-row items-center gap-3">
        <Pressable
          role="button"
          accessibilityLabel={`${label}: ${value ? formatDate(value, 'UTC') : 'Choose a date'}`}
          aria-expanded={open}
          disabled={disabled}
          onPress={() => setOpen(!open)}
          className={`min-h-12 flex-1 justify-center rounded-lg border border-gray-300 px-3 ${
            disabled ? 'bg-gray-50' : 'bg-white active:bg-gray-100'
          }`}>
          <Text className={`text-[16px] ${value ? 'text-gray-900' : 'text-gray-500'}`}>
            {value ? formatDate(value, 'UTC') : 'Choose a date'}
          </Text>
        </Pressable>

        {onClear && value !== '' && (
          <Button
            variant="link"
            title="Clear"
            accessibilityLabel={`Clear ${label}`}
            disabled={disabled}
            onPress={() => {
              onClear();
              setOpen(false);
            }}
          />
        )}
      </View>

      {open && (
        <Calendar
          value={value}
          min={min}
          max={max}
          initialDate={value || today}
          onChange={(date) => {
            onChange(date);
            setOpen(false);
          }}
        />
      )}
    </View>
  );
}

// A date that can't be in the future.
export function PastDateField(props: {
  label: string;
  value: string;
  onChange: (date: string) => void;
}) {
  return <DateField {...props} max={todayInIndia()} />;
}
