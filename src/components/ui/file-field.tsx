import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/feedback';
import { FieldLabel } from '@/components/ui/text-field';
import { pickFile } from '@/lib/files/pickFile';
import { PickedFile, UPLOAD_MIME_TYPES } from '@/lib/files/types';
import { formatFileSize } from '@/lib/format';

export function FileField({
  label,
  maxBytes,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  maxBytes: number;
  value: PickedFile | null;
  onChange: (file: PickedFile | null) => void;
  disabled?: boolean;
}) {
  const [error, setError] = useState('');

  const maxMb = maxBytes / 1024 / 1024;

  const choose = async () => {
    setError('');

    try {
      const file = await pickFile();

      if (!file) {
        return;
      }

      if (file.size > maxBytes) {
        setError(`Files must be ${maxMb} MB or smaller`);
      } else if (!UPLOAD_MIME_TYPES.includes(file.mimeType)) {
        setError('Only PDF, JPG and PNG files can be uploaded');
      } else {
        onChange(file);
      }
    } catch {
      setError('Could not open the file');
    }
  };

  return (
    <View className="gap-2">
      <FieldLabel label={label} hint={`PDF, JPG or PNG, up to ${maxMb} MB`} />

      <View className="flex-row flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          title={value ? 'Change file' : 'Choose file'}
          accessibilityLabel={`${value ? 'Change' : 'Choose'} file: ${label}`}
          onPress={choose}
          disabled={disabled}
        />

        {value && (
          <Text className="shrink text-sm text-gray-700">
            {value.name} ({formatFileSize(value.size)})
          </Text>
        )}
      </View>

      <ErrorText message={error} />
    </View>
  );
}
