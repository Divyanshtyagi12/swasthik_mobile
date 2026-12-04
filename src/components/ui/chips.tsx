import { Pressable, Text, View } from 'react-native';

// Pick one of a few options, such as a filter or a tab.
export function Chips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly (readonly [T, string])[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <View role="radiogroup" className="flex-row flex-wrap gap-2">
      {options.map(([option, label]) => {
        const selected = option === value;

        return (
          <Pressable
            key={option}
            role="radio"
            aria-checked={selected}
            onPress={() => onChange(option)}
            className={`min-h-11 justify-center rounded-full border px-4 ${
              selected ? 'border-blue-600 bg-blue-600' : 'border-gray-300 bg-white active:bg-gray-100'
            }`}>
            <Text className={`text-sm font-medium ${selected ? 'text-white' : 'text-gray-900'}`}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
