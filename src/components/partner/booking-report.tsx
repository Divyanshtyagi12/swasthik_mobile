import { useState } from 'react';
import { Text, View } from 'react-native';

import { RiskMeter } from '@/components/records/risk-meter';
import { Button } from '@/components/ui/button';
import { ErrorText } from '@/components/ui/feedback';
import { FileField } from '@/components/ui/file-field';
import { Select } from '@/components/ui/select';
import { TextField } from '@/components/ui/text-field';
import { authFetch } from '@/lib/auth/authFetch';
import { errorMessage } from '@/lib/errorMessage';
import { appendFile, openAuthFile } from '@/lib/files/authFiles';
import { PickedFile } from '@/lib/files/types';
import { AuthUser } from '@/lib/firebase/types';
import { RECORD_MAX_BYTES, RISK_LEVEL_LABELS, RISK_LEVELS, RiskLevel } from '@/types/records';

export interface BookingReportInfo {
  _id: string;
  riskLevel?: RiskLevel;
  fileName: string;
  mimeType?: string;
}

/*
 * On a completed booking: upload the test report, or see and replace
 * the one already shared with the customer.
 */

export function BookingReport({
  user,
  appointmentId,
  report,
  onUploaded,
}: {
  user: AuthUser;
  appointmentId: string;
  report: BookingReportInfo | null;
  onUploaded: (report: BookingReportInfo) => void;
}) {
  const [open, setOpen] = useState(!report);
  const [riskLevel, setRiskLevel] = useState<RiskLevel | ''>(report?.riskLevel || '');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<PickedFile | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const upload = async () => {
    if (!riskLevel) {
      setError('Choose the result summary');
      return;
    }

    if (!file) {
      setError('Choose the report file');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();

      appendFile(formData, 'file', file);
      formData.append('riskLevel', riskLevel);
      formData.append('notes', notes);

      const result = await authFetch<{ report: BookingReportInfo }>(
        user,
        `/api/partner/bookings/${appointmentId}/report`,
        { method: 'POST', body: formData }
      );

      onUploaded(result.report);
      setFile(null);
      setNotes('');
      setOpen(false);
    } catch (error) {
      setError(errorMessage(error, 'Upload failed'));
    }

    setUploading(false);
  };

  const view = async () => {
    if (!report) {
      return;
    }

    setError('');

    try {
      await openAuthFile(user, `/api/records/${report._id}/file`, report);
    } catch (error) {
      setError(errorMessage(error, 'Could not open file'));
    }
  };

  return (
    <View className="gap-3 rounded-lg bg-gray-50 p-3">
      {report && (
        <View className="gap-1">
          <Text className="text-sm font-medium text-green-700">
            ✓ Report shared with the customer
          </Text>
          {report.riskLevel && <RiskMeter level={report.riskLevel} />}
          <View className="flex-row gap-5">
            <Button
              variant="link"
              title="View"
              accessibilityLabel="View the report"
              onPress={view}
            />
            {!open && (
              <Button
                variant="link"
                title="Replace"
                accessibilityLabel="Replace the report"
                onPress={() => setOpen(true)}
              />
            )}
          </View>
        </View>
      )}

      {open && (
        <>
          <Text className="text-sm font-medium text-gray-900">
            {report ? 'Replace the report' : 'Upload the test report'}
          </Text>
          <Select
            label="Result summary"
            options={RISK_LEVELS.map((level) => [level, RISK_LEVEL_LABELS[level]] as const)}
            value={riskLevel}
            onChange={setRiskLevel}
            disabled={uploading}
          />
          <FileField
            label="Report"
            maxBytes={RECORD_MAX_BYTES}
            value={file}
            onChange={setFile}
            disabled={uploading}
          />
          <TextField
            label="Note for the customer"
            hint="optional"
            value={notes}
            onChangeText={setNotes}
            maxLength={1000}
            placeholder="For example: please consult your doctor"
          />
          <View className="flex-row gap-3">
            <Button
              title={uploading ? 'Uploading...' : 'Share report'}
              disabled={uploading}
              onPress={upload}
            />
            {report && (
              <Button
                variant="secondary"
                title="Cancel"
                disabled={uploading}
                onPress={() => setOpen(false)}
              />
            )}
          </View>
        </>
      )}

      <ErrorText message={error} />
    </View>
  );
}
