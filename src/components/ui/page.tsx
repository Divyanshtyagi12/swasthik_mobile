import { useHeaderHeight } from 'expo-router/react-navigation';
import { type ReactNode } from 'react';
import { KeyboardAvoidingView, RefreshControl, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Keeps whatever is inside it above the keyboard.
export function KeyboardView({ children }: { children: ReactNode }) {
  const headerHeight = useHeaderHeight();

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
      className="flex-1 bg-gray-50">
      {children}
    </KeyboardAvoidingView>
  );
}

// A scrolling screen. Pass onRefresh to allow pulling down to reload.
export function Page({
  children,
  refreshing = false,
  onRefresh,
}: {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      contentContainerClassName="mx-auto w-full max-w-4xl gap-5 p-4"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} /> : undefined
      }>
      {children}
    </ScrollView>
  );
}
