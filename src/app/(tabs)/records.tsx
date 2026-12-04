import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { SignedIn } from '@/components/auth/signed-in';
import { AddRecordForm } from '@/components/records/add-record-form';
import { RecordCard } from '@/components/records/record-card';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/chips';
import { EmptyText, ErrorText, LoadStatus } from '@/components/ui/feedback';
import { KeyboardView, Page } from '@/components/ui/page';
import { SearchBar } from '@/components/ui/search-bar';
import { authFetch } from '@/lib/auth/authFetch';
import { useAuthData } from '@/lib/auth/useAuthData';
import { AuthUser } from '@/lib/firebase/types';
import { formatDate, formatRupees } from '@/lib/format';
import { HealthRecordItem, RecordKind } from '@/types/records';

interface InvoiceItem {
  _id: string;
  invoiceNumber: string;
  serviceName: string;
  shopName: string;
  appointmentDate: string;
  finalPrice: number;
}

const TABS = [
  ['reports', 'Reports'],
  ['prescriptions', 'Prescriptions'],
  ['invoices', 'Invoices'],
] as const;

type Tab = (typeof TABS)[number][0];

function byYear(records: HealthRecordItem[]) {
  const groups = new Map<string, HealthRecordItem[]>();

  for (const record of records) {
    const year = record.recordDate.slice(0, 4);

    groups.set(year, [...(groups.get(year) || []), record]);
  }

  return [...groups.entries()];
}

function SummaryTile({
  label,
  value,
  alert = false,
}: {
  label: string;
  value: string;
  alert?: boolean;
}) {
  return (
    <View className={`flex-1 gap-1 rounded-xl p-3 shadow-sm ${alert ? 'bg-red-50' : 'bg-white'}`}>
      <Text className="text-xs text-gray-500">{label}</Text>
      <Text className={`text-base font-semibold ${alert ? 'text-red-700' : 'text-gray-900'}`}>
        {value}
      </Text>
    </View>
  );
}

function Summary({ reports }: { reports: HealthRecordItem[] }) {
  const attention = reports.filter((record) => record.riskLevel === 'attention').length;

  return (
    <View className="flex-row gap-3">
      <SummaryTile label="Reports" value={String(reports.length)} />
      <SummaryTile
        label="Marked needs attention"
        value={String(attention)}
        alert={attention > 0}
      />
      <SummaryTile
        label="Last test"
        value={reports[0] ? formatDate(reports[0].recordDate, 'UTC') : 'None yet'}
      />
    </View>
  );
}

// Give it a key with the kind, so switching tabs clears the search and form.
function RecordList({
  user,
  kind,
  records,
  onChange,
}: {
  user: AuthUser;
  kind: RecordKind;
  // Every record, newest first.
  records: HealthRecordItem[];
  onChange: (update: (records: HealthRecordItem[]) => HealthRecordItem[]) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState('');

  const isReport = kind === 'report';

  const query = search.trim().toLowerCase();

  const ofKind = records.filter((record) => record.kind === kind);

  const shown = ofKind.filter(
    (record) =>
      record.title.toLowerCase().includes(query) ||
      record.providerName?.toLowerCase().includes(query)
  );

  const remove = async (record: HealthRecordItem) => {
    await authFetch(user, `/api/records/${record._id}`, { method: 'DELETE' });

    onChange((current) => current.filter((item) => item._id !== record._id));
  };

  const add = (record: HealthRecordItem) => {
    // Re-sort so the new record lands in date order.
    onChange((current) =>
      [...current, record].sort((a, b) => b.recordDate.localeCompare(a.recordDate))
    );
    setAdding(false);
  };

  return (
    <>
      {isReport && <Summary reports={ofKind} />}

      <SearchBar
        value={search}
        onChangeText={setSearch}
        onSubmit={() => {}}
        onClear={() => setSearch('')}
        label={isReport ? 'Search reports' : 'Search prescriptions'}
        placeholder={isReport ? 'Search by test or lab' : 'Search by title or doctor'}
      />

      {adding ? (
        <AddRecordForm user={user} kind={kind} onAdded={add} onClose={() => setAdding(false)} />
      ) : (
        <Button
          title={isReport ? '+ Add report' : '+ Add prescription'}
          onPress={() => setAdding(true)}
        />
      )}

      {shown.length === 0 && (
        <EmptyText
          message={
            query
              ? 'Nothing matches your search.'
              : isReport
                ? 'No reports yet. Reports from tests you book on Swasthik appear here automatically, and you can add reports from other labs.'
                : "No prescriptions yet. Add your doctor's prescriptions to keep them handy."
          }
        />
      )}

      {byYear(shown).map(([year, items]) => (
        <View key={year} className="gap-3">
          <Text role="heading" className="text-sm font-semibold text-gray-500">
            {year}
          </Text>
          {items.map((record) => (
            <RecordCard
              key={record._id}
              user={user}
              record={record}
              onDelete={() => remove(record)}
            />
          ))}
        </View>
      ))}
    </>
  );
}

function InvoiceList({ invoices }: { invoices: InvoiceItem[] }) {
  if (invoices.length === 0) {
    return (
      <EmptyText message="No invoices yet. An invoice appears here once a centre marks your booking completed." />
    );
  }

  return invoices.map((invoice) => (
    <View
      key={invoice._id}
      className="flex-row items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
      <View className="flex-1 gap-0.5">
        <Text className="text-base font-semibold text-gray-900">{invoice.serviceName}</Text>
        <Text className="text-sm text-gray-600">
          {invoice.shopName} · {formatDate(invoice.appointmentDate, 'UTC')}
        </Text>
        <Text className="text-xs text-gray-500">{invoice.invoiceNumber}</Text>
      </View>

      <View className="items-end">
        <Text className="text-base font-semibold text-gray-900">
          {formatRupees(invoice.finalPrice)}
        </Text>
        <Button
          variant="link"
          title="View invoice"
          accessibilityLabel={`View invoice ${invoice.invoiceNumber}`}
          onPress={() =>
            router.push({
              pathname: '/records/invoices/[appointmentId]',
              params: { appointmentId: invoice._id },
            })
          }
        />
      </View>
    </View>
  ));
}

function Records({ user }: { user: AuthUser }) {
  // The tab lives in the URL, so links and the back button work.
  const { tab: requested } = useLocalSearchParams<{ tab?: string }>();

  const tab: Tab = TABS.find(([value]) => value === requested)?.[0] ?? 'reports';

  const records = useAuthData<{ records: HealthRecordItem[] }>(user, '/api/records');
  const invoices = useAuthData<{ invoices: InvoiceItem[] }>(user, '/api/records/invoices');

  const current = tab === 'invoices' ? invoices : records;

  const kind: RecordKind = tab === 'prescriptions' ? 'prescription' : 'report';

  return (
    <KeyboardView>
      <Page refreshing={current.refreshing} onRefresh={current.reload}>
        <Text className="text-base text-gray-600">
          Your test reports, prescriptions and invoices in one place.
        </Text>

        <Chips options={TABS} value={tab} onChange={(value) => router.setParams({ tab: value })} />

        {!current.data ? (
          <LoadStatus
            error={current.error}
            refreshing={current.refreshing}
            onRetry={current.reload}
          />
        ) : (
          <>
            <ErrorText message={current.error} />

            {tab === 'invoices'
              ? invoices.data && <InvoiceList invoices={invoices.data.invoices} />
              : records.data && (
                  <RecordList
                    key={kind}
                    user={user}
                    kind={kind}
                    records={records.data.records}
                    onChange={(update) =>
                      records.setData((data) => ({ ...data, records: update(data.records) }))
                    }
                  />
                )}
          </>
        )}

        <Text className="text-xs text-gray-500">
          The summary on a report is the lab&apos;s own. Please discuss your results with a doctor.
          Only you and the centre that did the test can see your records.
        </Text>
      </Page>
    </KeyboardView>
  );
}

export default function RecordsScreen() {
  return (
    <SignedIn message="Log in to see your health records." next="/records">
      {(user) => <Records user={user} />}
    </SignedIn>
  );
}
