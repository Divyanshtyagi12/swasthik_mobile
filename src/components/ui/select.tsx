import { useState } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { FieldLabel } from '@/components/ui/text-field';

// Pick one option from a list that opens over the screen.
export function Select<T extends string>({
  label,
  options,
  value,
  onChange,
  placeholder = 'Choose one',
  disabled = false,
  className = '',
}: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T | '';
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  const selected = options.find(([option]) => option === value)?.[1];

  return (
    <View className={`gap-1 ${className}`}>
      <FieldLabel label={label} />

      <Pressable
        role="button"
        accessibilityLabel={`${label}: ${selected || placeholder}`}
        disabled={disabled}
        onPress={() => setOpen(true)}
        className={`min-h-12 flex-row items-center justify-between gap-2 rounded-lg border border-gray-300 px-3 ${
          disabled ? 'bg-gray-50' : 'bg-white active:bg-gray-100'
        }`}>
        <Text
          className={`flex-1 text-[16px] ${
            selected ? (disabled ? 'text-gray-600' : 'text-gray-900') : 'text-gray-500'
          }`}>
          {selected || placeholder}
        </Text>
        <Text className="text-gray-500">▾</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View className="flex-1 justify-end bg-black/40 md:items-center md:justify-center">
          <Pressable
            accessibilityLabel="Close"
            onPress={() => setOpen(false)}
            className="absolute inset-0"
          />

          <View className="max-h-[75%] w-full rounded-t-2xl bg-white md:max-w-md md:rounded-2xl">
            <SafeAreaView edges={['bottom']} style={{ flexShrink: 1 }}>
              <Text role="heading" className="p-4 text-lg font-semibold text-gray-900">
                {label}
              </Text>

              <FlatList
                data={options}
                keyExtractor={([option]) => option}
                style={{ flexShrink: 1 }}
                ListEmptyComponent={
                  <Text className="p-4 text-sm text-gray-600">Nothing to choose from.</Text>
                }
                renderItem={({ item: [option, optionLabel] }) => (
                  <Pressable
                    role="button"
                    onPress={() => {
                      onChange(option);
                      setOpen(false);
                    }}
                    className={`min-h-12 justify-center border-t border-gray-200 px-4 py-3 ${
                      option === value ? 'bg-blue-50' : 'active:bg-gray-100'
                    }`}>
                    <Text
                      className={`text-base ${
                        option === value ? 'font-medium text-blue-700' : 'text-gray-900'
                      }`}>
                      {optionLabel}
                    </Text>
                  </Pressable>
                )}
              />

              <View className="border-t border-gray-200 p-3">
                <Button variant="secondary" title="Close" onPress={() => setOpen(false)} />
              </View>
            </SafeAreaView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
