import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/feedback';
import { apiFetch } from '@/lib/api/apiFetch';
import { hasAppointmentStarted } from '@/lib/appointments/hasAppointmentStarted';
import { TIME_SLOTS } from '@/lib/appointments/timeSlots';
import { formatTime } from '@/lib/format';

// Give it a key with the date, so each date starts fresh. For home
// collection, pass atHome and the centre's home visit times as slots.
export function TimeSlots({
  shopId,
  date,
  value,
  onChange,
  atHome = false,
  slots = TIME_SLOTS,
}: {
  shopId: string;
  date: string;
  value: string;
  onChange: (time: string) => void;
  atHome?: boolean;
  slots?: readonly string[];
}) {
  const [bookedTimes, setBookedTimes] = useState<string[] | null>(null);
  const [error, setError] = useState('');

  // Only the newest request may change anything.
  const latestRequest = useRef(0);

  const load = useCallback(async () => {
    const request = ++latestRequest.current;

    let times: string[] | null = null;

    try {
      const result = await apiFetch<{ bookedTimes: string[] }>(
        `/api/shops/${encodeURIComponent(shopId)}/booked-times?date=${date}${atHome ? '&type=home' : ''}`
      );

      times = result.bookedTimes;
    } catch (error) {
      console.warn('Error loading time slots:', error);
    }

    if (request !== latestRequest.current) {
      return;
    }

    if (times) {
      setBookedTimes(times);
      setError('');
    } else {
      setError('Unable to load time slots.');
    }
  }, [shopId, date, atHome]);

  // Also runs on coming back from the confirm screen, where a slot may have
  // turned out to be taken.
  useFocusEffect(
    useCallback(() => {
      load();

      return () => {
        latestRequest.current++;
      };
    }, [load])
  );

  if (error) {
    return (
      <View className="items-start gap-3">
        <ErrorText message={error} />
        <Button
          variant="secondary"
          title="Try again"
          onPress={() => {
            setError('');
            load();
          }}
        />
      </View>
    );
  }

  if (!bookedTimes) {
    return <ActivityIndicator color="#2563eb" />;
  }

  const isOpen = (time: string) =>
    !bookedTimes.includes(time) && !hasAppointmentStarted(date, time);

  if (!slots.some(isOpen)) {
    return (
      <Text className="text-sm text-gray-600">
        No time slots are left on this day. Please choose another date.
      </Text>
    );
  }

  return (
    <View role="radiogroup" className="flex-row flex-wrap gap-3">
      {slots.map((time) => {
        const open = isOpen(time);
        const selected = open && time === value;

        return (
          <Pressable
            key={time}
            role="radio"
            aria-checked={selected}
            accessibilityLabel={open ? formatTime(time) : `${formatTime(time)}, not available`}
            disabled={!open}
            onPress={() => onChange(time)}
            className={`min-h-12 min-w-24 items-center justify-center rounded-lg border px-3 ${
              selected
                ? 'border-blue-600 bg-blue-600'
                : open
                  ? 'border-gray-300 bg-white active:border-blue-600'
                  : 'border-gray-200 bg-gray-100'
            }`}>
            <Text
              className={`text-sm font-medium ${
                selected ? 'text-white' : open ? 'text-gray-900' : 'text-gray-400 line-through'
              }`}>
              {formatTime(time)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
