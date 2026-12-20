import { Pressable, Text, View } from 'react-native';

// A tick box shaped like a chip, for picking several items from a list.
export function Checkbox({
  label,
  checked,
  disabled,
  onPress,
}: {
  label: string;
  checked: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-11 flex-row items-center gap-2 rounded-full border px-3 ${
        checked ? 'border-blue-600 bg-blue-50' : 'border-gray-300 bg-white active:bg-gray-100'
      } ${disabled ? 'opacity-60' : ''}`}>
      <View
        className={`h-5 w-5 items-center justify-center rounded border ${
          checked ? 'border-blue-600 bg-blue-600' : 'border-gray-400 bg-white'
        }`}>
        {checked && <Text className="text-xs font-bold leading-4 text-white">✓</Text>}
      </View>
      <Text className={`text-sm ${checked ? 'font-medium text-blue-800' : 'text-gray-800'}`}>
        {label}
      </Text>
    </Pressable>
  );
}
