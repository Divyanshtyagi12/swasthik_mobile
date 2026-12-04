import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { PastDateField } from '@/components/ui/date-field';
import { ErrorText } from '@/components/ui/feedback';
import { FileField } from '@/components/ui/file-field';
import { Section } from '@/components/ui/section';
import { TextField } from '@/components/ui/text-field';
import { authFetch } from '@/lib/auth/authFetch';
import { errorMessage } from '@/lib/errorMessage';
import { appendFile } from '@/lib/files/authFiles';
import { PickedFile } from '@/lib/files/types';
import { AuthUser } from '@/lib/firebase/types';
import { HealthRecordItem, RECORD_MAX_BYTES, RecordKind } from '@/types/records';

/*
 * Lets customers keep reports and prescriptions from outside Swasthik
 * alongside their bookings.
 */

export function AddRecordForm({
  user,
  kind,
  onAdded,
  onClose,
}: {
  user: AuthUser;
  kind: RecordKind;
  onAdded: (record: HealthRecordItem) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState('');
  const [recordDate, setRecordDate] = useState('');
  const [providerName, setProviderName] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<PickedFile | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isReport = kind === 'report';

  const save = async () => {
    if (!title.trim()) {
      setError(isReport ? 'Enter the test name' : 'Enter a title');
      return;
    }

    if (!recordDate) {
      setError('Choose the date');
      return;
    }

    if (!file) {
      setError('Choose a file');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const formData = new FormData();

      formData.append('kind', kind);
      formData.append('title', title);
      formData.append('recordDate', recordDate);
      formData.append('providerName', providerName);
      formData.append('notes', notes);
      appendFile(formData, 'file', file);

      const result = await authFetch<{ record: HealthRecordItem }>(user, '/api/records', {
        method: 'POST',
        body: formData,
      });

      onAdded(result.record);
    } catch (error) {
      setError(errorMessage(error, 'Failed to save'));
      setSaving(false);
    }
  };

  return (
    <Section title={isReport ? 'Add a test report' : 'Add a prescription'}>
      <TextField
        label={isReport ? 'Test name' : 'Title'}
        value={title}
        onChangeText={setTitle}
        maxLength={150}
        placeholder={isReport ? 'Complete Blood Count (CBC)' : 'Fever and cough'}
      />
      <PastDateField
        label={isReport ? 'Test date' : 'Prescribed on'}
        value={recordDate}
        onChange={setRecordDate}
      />
      <TextField
        label={isReport ? 'Lab or hospital' : 'Doctor or clinic'}
        hint="optional"
        value={providerName}
        onChangeText={setProviderName}
        maxLength={150}
      />
      <FileField
        label="File"
        maxBytes={RECORD_MAX_BYTES}
        value={file}
        onChange={setFile}
        disabled={saving}
      />
      <TextField
        label="Notes"
        hint="optional"
        value={notes}
        onChangeText={setNotes}
        maxLength={1000}
        multiline
      />

      <ErrorText message={error} />

      <View className="flex-row gap-3">
        <Button title={saving ? 'Saving...' : 'Save'} onPress={save} disabled={saving} />
        <Button variant="secondary" title="Cancel" onPress={onClose} disabled={saving} />
      </View>
    </Section>
  );
}
