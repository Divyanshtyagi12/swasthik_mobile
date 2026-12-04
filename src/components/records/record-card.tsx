import { useState } from 'react';
import { Text, View } from 'react-native';

import { RiskMeter } from '@/components/records/risk-meter';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/feedback';
import { confirm } from '@/lib/confirm';
import { errorMessage } from '@/lib/errorMessage';
import { downloadAuthFile, openAuthFile } from '@/lib/files/authFiles';
import { AuthUser } from '@/lib/firebase/types';
import { formatDate } from '@/lib/format';
import { HealthRecordItem } from '@/types/records';

export function RecordCard({
  user,
  record,
  onDelete,
}: {
  user: AuthUser;
  record: HealthRecordItem;
  onDelete: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const filePath = `/api/records/${record._id}/file`;

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError('');

    try {
      await task();
    } catch (error) {
      setError(errorMessage(error));
    }

    setBusy(false);
  };

  const remove = async () => {
    if (await confirm(`Delete "${record.title}"?`, 'Delete')) {
      await run(onDelete);
    }
  };

  return (
    <View className="gap-3 rounded-xl bg-white p-4 shadow-sm">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text className="text-base font-semibold text-gray-900">{record.title}</Text>
          <Text className="text-sm text-gray-700">{formatDate(record.recordDate, 'UTC')}</Text>
          {record.providerName ? (
            <Text className="text-sm text-gray-600">{record.providerName}</Text>
          ) : null}
          <Text className="text-xs text-gray-500">
            {record.source === 'centre' ? 'From your Swasthik booking' : 'Added by you'}
          </Text>
        </View>

        {record.riskLevel && (
          <View className="items-end gap-1">
            <Text className="text-xs text-gray-500">Lab summary</Text>
            <RiskMeter level={record.riskLevel} />
          </View>
        )}
      </View>

      {record.notes ? (
        <Text className="rounded bg-gray-50 p-2 text-sm text-gray-700">{record.notes}</Text>
      ) : null}

      <View className="flex-row flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          title="Download"
          accessibilityLabel={`Download ${record.title}`}
          disabled={busy}
          onPress={() => run(() => downloadAuthFile(user, `${filePath}?download=1`, record))}
        />
        <Button
          variant="secondary"
          title={record.kind === 'report' ? 'View report' : 'View prescription'}
          accessibilityLabel={`View ${record.title}`}
          disabled={busy}
          onPress={() => run(() => openAuthFile(user, filePath, record))}
        />
        {record.source === 'customer' && (
          <Button
            variant="dangerLink"
            title="Delete"
            accessibilityLabel={`Delete ${record.title}`}
            disabled={busy}
            onPress={remove}
            className="px-2"
          />
        )}
      </View>

      <ErrorText message={error} />
    </View>
  );
}
