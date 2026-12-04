import { useState } from 'react';
import { Text, View } from 'react-native';

import { useOwnerShop } from '@/components/partner/partner-provider';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/feedback';
import { FileField } from '@/components/ui/file-field';
import { Select } from '@/components/ui/select';
import { authFetch } from '@/lib/auth/authFetch';
import { confirm } from '@/lib/confirm';
import { errorMessage } from '@/lib/errorMessage';
import { appendFile, openAuthFile } from '@/lib/files/authFiles';
import { PickedFile } from '@/lib/files/types';
import { AuthUser } from '@/lib/firebase/types';
import { formatFileSize } from '@/lib/format';
import {
  SHOP_DOCUMENT_TYPE_LABELS,
  SHOP_DOCUMENT_TYPES,
  ShopDocumentRecord,
  ShopDocumentType,
} from '@/types/shop';

// Must match DOCUMENT_MAX_BYTES in the API's lib/shops/shopRules.ts.
const MAX_BYTES = 2 * 1024 * 1024;

export function DocumentList({
  user,
  documents,
  onDelete,
  deletingId = null,
}: {
  user: AuthUser;
  documents: ShopDocumentRecord[];
  onDelete?: (document: ShopDocumentRecord) => void;
  deletingId?: string | null;
}) {
  const [error, setError] = useState('');

  if (documents.length === 0) {
    return <Text className="text-sm text-gray-600">No documents uploaded.</Text>;
  }

  const view = async (document: ShopDocumentRecord) => {
    setError('');

    try {
      await openAuthFile(user, `/api/shop-documents/${document._id}`, document);
    } catch (error) {
      setError(errorMessage(error, 'Could not open file'));
    }
  };

  return (
    <View className="gap-3">
      {documents.map((document) => (
        <View key={document._id} className="rounded-lg border border-gray-200 px-3 pt-3">
          <Text className="text-sm font-medium text-gray-900">
            {SHOP_DOCUMENT_TYPE_LABELS[document.type]}
          </Text>
          <Text className="text-sm text-gray-600">
            {document.fileName} · {formatFileSize(document.size)}
          </Text>

          <View className="flex-row gap-5">
            <Button
              variant="link"
              title="View"
              accessibilityLabel={`View ${document.fileName}`}
              onPress={() => view(document)}
            />
            {onDelete && (
              <Button
                variant="dangerLink"
                title={deletingId === document._id ? 'Deleting...' : 'Delete'}
                accessibilityLabel={`Delete ${document.fileName}`}
                disabled={deletingId !== null}
                onPress={() => onDelete(document)}
              />
            )}
          </View>
        </View>
      ))}

      <ErrorText message={error} />
    </View>
  );
}

export function ShopDocuments({ editable }: { editable: boolean }) {
  const { user, documents, setDocuments } = useOwnerShop();

  const [type, setType] = useState<ShopDocumentType | ''>('');
  const [file, setFile] = useState<PickedFile | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const upload = async () => {
    if (!type) {
      setError('Choose the document type');
      return;
    }

    if (!file) {
      setError('Choose a file to upload');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();

      formData.append('type', type);
      appendFile(formData, 'file', file);

      const result = await authFetch<{ document: ShopDocumentRecord }>(
        user,
        '/api/partner/shop/documents',
        { method: 'POST', body: formData }
      );

      setDocuments((current) => [...current, result.document]);
      setType('');
      setFile(null);
    } catch (error) {
      setError(errorMessage(error, 'Upload failed'));
    }

    setUploading(false);
  };

  const remove = async (document: ShopDocumentRecord) => {
    if (!(await confirm(`Delete ${document.fileName}?`, 'Delete'))) {
      return;
    }

    setDeletingId(document._id);
    setError('');

    try {
      await authFetch(user, `/api/partner/shop/documents/${document._id}`, { method: 'DELETE' });

      setDocuments((current) => current.filter((item) => item._id !== document._id));
    } catch (error) {
      setError(errorMessage(error, 'Delete failed'));
    }

    setDeletingId(null);
  };

  return (
    <View className="gap-4">
      <Text className="text-sm text-gray-600">
        Upload your business registration and any lab registration or licence your state requires.
        Quality accreditations such as NABL are optional.
      </Text>

      <DocumentList
        user={user}
        documents={documents}
        onDelete={editable ? remove : undefined}
        deletingId={deletingId}
      />

      {editable && (
        <View className="gap-4 rounded-lg border border-dashed border-gray-300 p-4">
          <Select
            label="Document type"
            options={SHOP_DOCUMENT_TYPES.map(
              (value) => [value, SHOP_DOCUMENT_TYPE_LABELS[value]] as const
            )}
            value={type}
            onChange={setType}
            disabled={uploading}
          />
          <FileField
            label="Document"
            maxBytes={MAX_BYTES}
            value={file}
            onChange={setFile}
            disabled={uploading}
          />
          <Button
            title={uploading ? 'Uploading...' : 'Upload'}
            disabled={uploading}
            onPress={upload}
          />
        </View>
      )}

      <ErrorText message={error} />
    </View>
  );
}
