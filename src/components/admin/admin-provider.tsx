import { router } from 'expo-router';
import { type ComponentType, createContext, type ReactNode, useContext } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { LoadStatus } from '@/components/ui/feedback';
import { useAuthData } from '@/lib/auth/useAuthData';
import { useAuthUser } from '@/lib/auth/useAuthUser';
import { AuthUser } from '@/lib/firebase/types';
import { UserProfile } from '@/types/user';

type Access =
  | { state: 'admin'; user: AuthUser }
  | { state: 'loggedOut' }
  | { state: 'denied'; account: string }
  | { state: 'loading'; error: string; refreshing: boolean; reload: () => void };

const AdminContext = createContext<Access | null>(null);

// Checks the role once for every admin screen. This only decides what to
// show: the API checks it again on each request.
export function AdminProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuthUser();

  const { data, error, refreshing, reload } = useAuthData<{ user: UserProfile }>(
    user,
    '/api/auth/profile'
  );

  let access: Access;

  if (!loading && !user) {
    access = { state: 'loggedOut' };
  } else if (!user || !data) {
    access = { state: 'loading', error, refreshing, reload };
  } else if (data.user.role === 'admin') {
    access = { state: 'admin', user };
  } else {
    access = {
      state: 'denied',
      account: data.user.email || data.user.phoneNumber || 'another account',
    };
  }

  return <AdminContext.Provider value={access}>{children}</AdminContext.Provider>;
}

function useAccess() {
  const access = useContext(AdminContext);

  if (!access) {
    throw new Error('Admin screens must be used inside AdminProvider');
  }

  return access;
}

// For screens wrapped in adminScreen.
export function useAdminUser() {
  const access = useAccess();

  if (access.state !== 'admin') {
    throw new Error('useAdminUser needs a logged-in admin');
  }

  return access.user;
}

function Notice({ text, action, onPress }: { text: string; action: string; onPress: () => void }) {
  return (
    <View className="flex-1 items-center justify-center gap-4 p-6">
      <Text className="text-center text-base text-gray-700">{text}</Text>
      <Button title={action} onPress={onPress} />
    </View>
  );
}

export function adminScreen(Screen: ComponentType) {
  return function AdminScreen() {
    const access = useAccess();

    switch (access.state) {
      case 'admin':
        return <Screen />;
      case 'loading':
        return (
          <LoadStatus
            error={access.error}
            refreshing={access.refreshing}
            onRetry={access.reload}
          />
        );
      case 'loggedOut':
        return (
          <Notice
            text="Log in with an admin account to continue."
            action="Login"
            onPress={() => router.push({ pathname: '/login', params: { next: '/admin' } })}
          />
        );
      case 'denied':
        return (
          <Notice
            text={`This area is for Swasthik admins. You're logged in as ${access.account}.`}
            action="Go to home page"
            onPress={() => router.dismissTo('/')}
          />
        );
    }
  };
}
