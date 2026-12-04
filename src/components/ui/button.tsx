import { Pressable, Text } from 'react-native';

const VARIANTS = {
  primary: { box: 'bg-blue-600 active:bg-blue-700', text: 'text-white' },
  success: { box: 'bg-green-700 active:bg-green-800', text: 'text-white' },
  warning: { box: 'bg-orange-700 active:bg-orange-800', text: 'text-white' },
  danger: { box: 'bg-red-600 active:bg-red-700', text: 'text-white' },
  secondary: { box: 'border border-gray-300 bg-white active:bg-gray-100', text: 'text-gray-900' },
  dangerOutline: { box: 'border border-red-300 bg-white active:bg-red-50', text: 'text-red-600' },
  link: { box: 'active:opacity-60', text: 'text-blue-600 underline' },
  dangerLink: { box: 'active:opacity-60', text: 'text-red-600 underline' },
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

export function Button({
  title,
  onPress,
  disabled = false,
  variant = 'primary',
  accessibilityLabel,
  className = '',
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  accessibilityLabel?: string;
  className?: string;
}) {
  const styles = VARIANTS[variant];

  const isLink = variant === 'link' || variant === 'dangerLink';

  return (
    <Pressable
      role="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-11 items-center justify-center rounded-lg ${
        isLink ? '' : 'px-4 py-2'
      } ${styles.box} ${disabled ? 'opacity-50' : ''} ${className}`}>
      <Text className={`text-center text-sm font-medium ${styles.text}`}>{title}</Text>
    </Pressable>
  );
}
