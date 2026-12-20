import '@/global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { HeaderLinks } from '@/components/layout/header-links';
import { MenuProvider } from '@/components/layout/menu-provider';

// Someone who opens a link to a test can still go back to the home screen.
export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <MenuProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerRight: () => <HeaderLinks /> }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Swasthik' }} />
        <Stack.Screen name="login" options={{ title: 'Login', headerRight: undefined }} />
        <Stack.Screen name="compare/index" options={{ title: 'Compare prices' }} />
        <Stack.Screen name="compare/[serviceId]" options={{ title: 'Compare prices' }} />
        <Stack.Screen name="categories/[concern]" options={{ title: 'Category' }} />
        <Stack.Screen name="shops/[shopId]/index" options={{ title: 'Centre' }} />
        <Stack.Screen
          name="shops/[shopId]/services/[serviceId]/index"
          options={{ title: 'Test details' }}
        />
        <Stack.Screen
          name="shops/[shopId]/services/[serviceId]/book/index"
          options={{ title: 'Book appointment' }}
        />
        <Stack.Screen
          name="shops/[shopId]/services/[serviceId]/book/confirm"
          options={{ title: 'Confirm appointment' }}
        />
        <Stack.Screen
          name="shops/[shopId]/packages/[packageId]/book/index"
          options={{ title: 'Book package' }}
        />
        <Stack.Screen
          name="shops/[shopId]/packages/[packageId]/book/confirm"
          options={{ title: 'Confirm package' }}
        />
        <Stack.Screen name="records/invoices/[appointmentId]" options={{ title: 'Invoice' }} />
        <Stack.Screen name="partner" options={{ title: 'Partner' }} />
        <Stack.Screen name="admin" options={{ title: 'Admin panel' }} />
      </Stack>
    </MenuProvider>
  );
}
