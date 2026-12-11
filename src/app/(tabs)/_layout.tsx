import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { BottomTabBar, Tabs } from 'expo-router/js-tabs';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeaderLinks } from '@/components/layout/header-links';
import { Logo } from '@/components/layout/logo';

const icon = (name: SymbolViewProps['name']) =>
  function TabIcon({ color, size }: { color: SymbolViewProps['tintColor']; size: number }) {
    return <SymbolView name={name} tintColor={color} size={size} />;
  };

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      // Wide screens use the links in the header instead.
      tabBar={(props) => (
        <View className="lg:hidden">
          <BottomTabBar {...props} />
        </View>
      )}
      screenOptions={{
        headerRight: () => <HeaderLinks />,
        headerTitleAlign: 'left',
        // The default height cuts off the labels.
        tabBarStyle: { height: 60 + insets.bottom, paddingTop: 4 },
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#4b5563',
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Swasthik',
          headerTitle: () => <Logo />,
          tabBarLabel: 'Home',
          tabBarIcon: icon({ ios: 'house', android: 'home', web: 'home' }),
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: 'My Bookings',
          tabBarLabel: 'Bookings',
          tabBarIcon: icon({ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }),
        }}
      />
      <Tabs.Screen
        name="records"
        options={{
          title: 'Health Records',
          tabBarLabel: 'Records',
          tabBarIcon: icon({ ios: 'doc.text', android: 'description', web: 'description' }),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'My Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: icon({ ios: 'person', android: 'person', web: 'person' }),
        }}
      />
    </Tabs>
  );
}
