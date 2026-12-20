import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { formatDate } from '@/lib/format';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const pad = (value: number) => String(value).padStart(2, '0');

// Months as "YYYY-MM", which compare correctly as text.
function addMonths(month: string, count: number) {
  const [year, number] = month.split('-').map(Number);

  return new Date(Date.UTC(year, number - 1 + count, 1)).toISOString().slice(0, 7);
}

function monthLabel(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function MonthButton({
  label,
  symbol,
  disabled,
  onPress,
}: {
  label: string;
  symbol: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      role="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      className={`h-11 w-11 items-center justify-center rounded-full ${
        disabled ? 'opacity-30' : 'active:bg-gray-100'
      }`}>
      <Text className="text-2xl text-gray-900">{symbol}</Text>
    </Pressable>
  );
}

// One month at a time. Dates are YYYY-MM-DD; min and max are included.
// isClosed rules out other days, such as weekdays a service isn't offered.
export function Calendar({
  value,
  onChange,
  min = '1900-01-01',
  max = '2999-12-31',
  isClosed,
  initialDate,
}: {
  value: string;
  onChange: (date: string) => void;
  min?: string;
  max?: string;
  isClosed?: (date: string) => boolean;
  // Which month to open on when nothing is chosen.
  initialDate: string;
}) {
  const [month, setMonth] = useState((value || initialDate).slice(0, 7));

  const [year, number] = month.split('-').map(Number);

  const dayCount = new Date(Date.UTC(year, number, 0)).getUTCDate();

  // Monday first.
  const blanks = (new Date(`${month}-01T00:00:00Z`).getUTCDay() + 6) % 7;

  const cells = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: dayCount }, (_, index) => index + 1),
  ];

  return (
    <View className="w-full max-w-sm">
      <View className="flex-row items-center justify-between">
        <MonthButton
          label="Previous month"
          symbol="‹"
          disabled={month <= min.slice(0, 7)}
          onPress={() => setMonth(addMonths(month, -1))}
        />
        <Text aria-live="polite" className="text-base font-semibold text-gray-900">
          {monthLabel(month)}
        </Text>
        <MonthButton
          label="Next month"
          symbol="›"
          disabled={month >= max.slice(0, 7)}
          onPress={() => setMonth(addMonths(month, 1))}
        />
      </View>

      <View className="flex-row">
        {WEEKDAYS.map((day) => (
          <Text key={day} className="flex-1 py-2 text-center text-xs text-gray-500">
            {day}
          </Text>
        ))}
      </View>

      <View className="flex-row flex-wrap">
        {cells.map((day, index) => {
          if (day === null) {
            return <View key={`blank-${index}`} style={{ width: `${100 / 7}%` }} />;
          }

          const date = `${month}-${pad(day)}`;
          const disabled = date < min || date > max || Boolean(isClosed?.(date));
          const selected = date === value;

          return (
            <View key={date} style={{ width: `${100 / 7}%` }} className="items-center">
              <Pressable
                role="button"
                accessibilityLabel={formatDate(date, 'UTC')}
                aria-selected={selected}
                disabled={disabled}
                onPress={() => onChange(date)}
                className={`h-11 w-11 items-center justify-center rounded-full ${
                  selected ? 'bg-blue-600' : 'active:bg-gray-100'
                }`}>
                <Text
                  className={`text-base ${
                    selected
                      ? 'font-semibold text-white'
                      : disabled
                        ? 'text-gray-300'
                        : 'text-gray-900'
                  }`}>
                  {day}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}
