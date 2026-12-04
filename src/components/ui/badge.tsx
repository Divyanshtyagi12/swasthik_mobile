import { Text } from 'react-native';

// Pass the background and text colours, such as SHOP_STATUS_STYLES[status].
export function Badge({ label, className }: { label: string; className: string }) {
  return (
    <Text className={`self-start overflow-hidden rounded px-2 py-1 text-xs font-medium ${className}`}>
      {label}
    </Text>
  );
}
