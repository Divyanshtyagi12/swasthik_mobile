import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Calendar } from '@/components/ui/calendar';
import { FieldLabel } from '@/components/ui/text-field';
import { todayInIndia } from '@/lib/dates';
import { formatDate } from '@/lib/format';

// A date that can't be in the future, as YYYY-MM-DD.
export function PastDateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (date: string) => void;
}) {
  const [open, setOpen] = useState(false);

  const today = todayInIndia();

  return (
    <View className="gap-1">
      <FieldLabel label={label} />

      <Pressable
        role="button"
        accessibilityLabel={`${label}: ${value ? formatDate(value, 'UTC') : 'Choose a date'}`}
        aria-expanded={open}
        onPress={() => setOpen(!open)}
        className="min-h-12 justify-center rounded-lg border border-gray-300 bg-white px-3 active:bg-gray-100">
        <Text className={`text-[16px] ${value ? 'text-gray-900' : 'text-gray-500'}`}>
          {value ? formatDate(value, 'UTC') : 'Choose a date'}
        </Text>
      </Pressable>

      {open && (
        <Calendar
          value={value}
          max={today}
          initialDate={today}
          onChange={(date) => {
            onChange(date);
            setOpen(false);
          }}
        />
      )}
    </View>
  );
}
