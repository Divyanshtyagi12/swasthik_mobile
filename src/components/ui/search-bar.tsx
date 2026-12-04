import { SymbolView } from 'expo-symbols';
import { Pressable, TextInput, View } from 'react-native';

const ICON_COLOR = '#6b7280';

export function SearchBar({
  value,
  onChangeText,
  onSubmit,
  onClear,
  label,
  placeholder,
}: {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  label: string;
  placeholder: string;
}) {
  return (
    <View
      accessibilityRole="search"
      className="min-h-12 flex-row items-center gap-2 rounded-xl border border-gray-300 bg-white pl-4 pr-1">
      <SymbolView
        name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
        tintColor={ICON_COLOR}
        size={20}
      />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        maxLength={100}
        accessibilityLabel={label}
        placeholder={placeholder}
        placeholderTextColor={ICON_COLOR}
        returnKeyType="search"
        autoCorrect={false}
        className="min-w-0 flex-1 py-3 text-[16px] text-gray-900 outline-none"
      />

      {value.length > 0 && (
        <Pressable
          role="button"
          accessibilityLabel="Clear search"
          onPress={onClear}
          className="h-11 w-11 items-center justify-center rounded-full active:bg-gray-100">
          <SymbolView
            name={{ ios: 'xmark', android: 'close', web: 'close' }}
            tintColor={ICON_COLOR}
            size={18}
          />
        </Pressable>
      )}
    </View>
  );
}
