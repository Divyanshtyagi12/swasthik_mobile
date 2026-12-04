import { getDocumentAsync } from 'expo-document-picker';

import { PickedFile, UPLOAD_MIME_TYPES } from '@/lib/files/types';

// Null if the user closes the picker.
export async function pickFile(): Promise<PickedFile | null> {
  const result = await getDocumentAsync({ type: UPLOAD_MIME_TYPES, base64: false });

  if (result.canceled) {
    return null;
  }

  const { uri, name, mimeType, size, file } = result.assets[0];

  return { uri, name, mimeType: mimeType || '', size: size || 0, file };
}
