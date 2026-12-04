import { Text, TextInput, type TextInputProps, View } from 'react-native';

export function FieldLabel({ label, hint }: { label: string; hint?: string }) {
  return (
    <Text className="text-sm font-medium text-gray-900">
      {label}
      {hint ? <Text className="font-normal text-gray-500"> ({hint})</Text> : null}
    </Text>
  );
}

export function TextField({
  label,
  hint,
  className = '',
  ...props
}: { label: string; hint?: string; className?: string } & TextInputProps) {
  return (
    <View className={`gap-1 ${className}`}>
      <FieldLabel label={label} hint={hint} />

      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#6b7280"
        textAlignVertical={props.multiline ? 'top' : 'center'}
        className={`rounded-lg border border-gray-300 px-3 text-[16px] ${
          props.multiline ? 'min-h-24 py-3' : 'min-h-12'
        } ${props.editable === false ? 'bg-gray-50 text-gray-600' : 'bg-white text-gray-900'}`}
        {...props}
      />
    </View>
  );
}
