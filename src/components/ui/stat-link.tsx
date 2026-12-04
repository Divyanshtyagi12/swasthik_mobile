import { type Href, Link } from 'expo-router';
import { Pressable, Text } from 'react-native';

// A number that opens the screen it is about.
export function StatLink({
  label,
  value,
  detail,
  href,
  highlight = false,
}: {
  label: string;
  value: string | number;
  detail?: string;
  href: Href;
  highlight?: boolean;
}) {
  return (
    <Link href={href} asChild>
      <Pressable
        className={`min-w-36 flex-1 gap-1 rounded-xl border p-4 ${
          highlight ? 'border-yellow-400 bg-yellow-50' : 'border-gray-200 bg-white'
        }`}>
        <Text className="text-sm text-gray-600">{label}</Text>
        <Text className="text-2xl font-semibold text-gray-900">{value}</Text>
        {detail ? <Text className="text-xs text-gray-500">{detail}</Text> : null}
      </Pressable>
    </Link>
  );
}
