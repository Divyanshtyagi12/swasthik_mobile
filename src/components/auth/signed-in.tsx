import { router } from 'expo-router';
import { type ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { useAuthUser } from '@/lib/auth/useAuthUser';
import { AuthUser } from '@/lib/firebase/types';

// Shows its children to logged-in users, and everyone else a way to log in
// and come back to `next`.
export function SignedIn({
  message,
  next,
  children,
}: {
  message: string;
  next: string;
  children: (user: AuthUser) => ReactNode;
}) {
  const { user, loading } = useAuthUser();

  if (user) {
    return children(user);
  }

  return (
    <View className="flex-1 items-center justify-center gap-4 bg-gray-50 p-6">
      {loading ? (
        <ActivityIndicator color="#2563eb" />
      ) : (
        <>
          <Text className="text-center text-base text-gray-700">{message}</Text>
          <Button
            title="Login"
            onPress={() => router.push({ pathname: '/login', params: { next } })}
          />
        </>
      )}
    </View>
  );
}
