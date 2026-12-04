import { type Href, router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';

import { FinishLogin } from '@/components/auth/finish-login';
import { LoginForm } from '@/components/auth/login-form';
import { KeyboardView } from '@/components/ui/page';
import { safeRedirect } from '@/lib/auth/safeRedirect';
import { useAuthUser } from '@/lib/auth/useAuthUser';

export default function LoginScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();

  const { user, loading } = useAuthUser();

  return (
    <KeyboardView>
      <ScrollView
        className="flex-1 bg-gray-50"
        contentContainerClassName="grow items-center justify-center p-4"
        keyboardShouldPersistTaps="handled">
        <View className="w-full max-w-md gap-6 rounded-xl bg-white p-6 shadow-sm">
          <View className="gap-2">
            <Text role="heading" className="text-2xl font-bold text-gray-900">
              Login
            </Text>
            <Text className="text-sm text-gray-500">Login with Google or your phone number.</Text>
          </View>

          {loading ? (
            <ActivityIndicator color="#2563eb" />
          ) : user ? (
            <FinishLogin
              key={user.uid}
              user={user}
              onDone={() => router.dismissTo(safeRedirect(next) as Href)}
            />
          ) : (
            <LoginForm />
          )}
        </View>
      </ScrollView>
    </KeyboardView>
  );
}
