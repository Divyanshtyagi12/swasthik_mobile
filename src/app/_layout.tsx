import '@/global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// Someone who opens a link to a test can still go back to the home screen.
export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Swasthik' }} />
        <Stack.Screen name="login" options={{ title: 'Login' }} />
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
        <Stack.Screen name="records/invoices/[appointmentId]" options={{ title: 'Invoice' }} />
        <Stack.Screen name="partner" options={{ title: 'Partner' }} />
        <Stack.Screen name="admin" options={{ title: 'Admin panel' }} />
      </Stack>
    </>
  );
}
