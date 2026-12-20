import { SymbolView } from 'expo-symbols';
import { Pressable, Text, View } from 'react-native';

/*
 * "Home collection" on the home screen: shows only centres that send a
 * collector, and only the tests they can collect at home.
 */

export function HomeCollectionFilter({
  value,
  onChange,
  centres,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
  // How many centres offer it.
  centres: number;
}) {
  return (
    <Pressable
      role="switch"
      aria-checked={value}
      accessibilityLabel={`Show only home sample collection, ${centres} ${
        centres === 1 ? 'centre' : 'centres'
      }`}
      onPress={() => onChange(!value)}
      className={`min-h-14 flex-row items-center gap-3 rounded-xl border-2 px-4 py-2 ${
        value ? 'border-teal-600 bg-teal-50' : 'border-gray-200 bg-white active:bg-gray-50'
      }`}>
      <View
        className={`h-10 w-10 items-center justify-center rounded-full ${
          value ? 'bg-teal-600' : 'bg-teal-50'
        }`}>
        <SymbolView
          name={{ ios: 'house.fill', android: 'home', web: 'home' }}
          tintColor={value ? '#ffffff' : '#0d9488'}
          size={22}
        />
      </View>

      <View className="flex-1">
        <Text className="text-base font-semibold text-gray-900">Home sample collection</Text>
        <Text className="text-sm text-gray-600">
          {value
            ? 'Showing centres that collect at home'
            : `No travel needed: ${centres} ${centres === 1 ? 'centre collects' : 'centres collect'} at home`}
        </Text>
      </View>

      {/* Looks like a switch, so it's clear it can be turned off. */}
      <View
        accessible={false}
        className={`h-7 w-12 justify-center rounded-full px-0.5 ${
          value ? 'items-end bg-teal-600' : 'items-start bg-gray-300'
        }`}>
        <View className="h-6 w-6 rounded-full bg-white shadow-sm" />
      </View>
    </Pressable>
  );
}
