import { type ReactNode } from 'react';
import { Text, View } from 'react-native';

export function PageHeading({ title, description }: { title: string; description?: string }) {
  return (
    <View className="gap-1">
      <Text role="heading" className="text-2xl font-bold text-gray-900">
        {title}
      </Text>
      {description ? <Text className="text-base text-gray-600">{description}</Text> : null}
    </View>
  );
}

export function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View className="gap-4 rounded-xl bg-white p-5 shadow-sm">
      {title ? (
        <Text role="heading" className="text-lg font-semibold text-gray-900">
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

export function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <View className="min-w-56 flex-1">
      <Text className="text-sm text-gray-500">{label}</Text>
      <Text className="text-base font-medium text-gray-900">{value || 'Not given'}</Text>
    </View>
  );
}
