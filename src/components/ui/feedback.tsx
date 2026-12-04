import { ActivityIndicator, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';

export function ErrorText({ message }: { message: string }) {
  return message ? (
    <Text role="alert" className="text-sm text-red-600">
      {message}
    </Text>
  ) : null;
}

export function EmptyText({ message }: { message: string }) {
  return (
    <View className="rounded-xl bg-white p-6 shadow-sm">
      <Text className="text-center text-sm text-gray-600">{message}</Text>
    </View>
  );
}

// Shown in place of a screen's content until there is something to show.
export function LoadStatus({
  error,
  refreshing = false,
  onRetry,
}: {
  error: string;
  refreshing?: boolean;
  onRetry: () => void;
}) {
  return (
    <View className="grow items-center justify-center gap-4 bg-gray-50 p-6">
      {error && !refreshing ? (
        <>
          <Text role="alert" className="text-center text-base text-red-600">
            {error}
          </Text>
          <Button title="Try again" onPress={onRetry} />
        </>
      ) : (
        <>
          <ActivityIndicator color="#2563eb" />
          <Text className="text-base text-gray-600">Loading...</Text>
        </>
      )}
    </View>
  );
}
