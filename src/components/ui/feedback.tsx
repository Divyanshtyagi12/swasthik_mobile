import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { CardSkeleton, Pulse } from '@/components/ui/skeleton';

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
  if (error && !refreshing) {
    return (
      <View className="grow items-center justify-center gap-4 bg-gray-50 p-6">
        <Text role="alert" className="text-center text-base text-red-600">
          {error}
        </Text>
        <Button title="Try again" onPress={onRetry} />
      </View>
    );
  }

  return (
    <View className="mx-auto w-full max-w-4xl grow bg-gray-50 p-4">
      <Pulse>
        <View className="gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </View>
      </Pulse>
    </View>
  );
}
