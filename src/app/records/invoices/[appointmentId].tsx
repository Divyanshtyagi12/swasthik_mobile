import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { SignedIn } from '@/components/auth/signed-in';
import { Button } from '@/components/ui/button';
import { ErrorText, LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { Section } from '@/components/ui/section';
import { useAuthData } from '@/lib/auth/useAuthData';
import { errorMessage } from '@/lib/errorMessage';
import { AuthUser } from '@/lib/firebase/types';
import { printHtml } from '@/lib/print';
import { describeInvoice, InvoiceData, invoiceHtml } from '@/lib/records/invoice';

function Party({ label, lines }: { label: string; lines: string[] }) {
  return (
    <View className="min-w-56 flex-1">
      <Text className="text-sm text-gray-500">{label}</Text>
      {lines.map((line, index) => (
        <Text
          key={line}
          className={`text-sm text-gray-900 ${index === 0 ? 'font-semibold' : ''}`}>
          {line}
        </Text>
      ))}
    </View>
  );
}

function AmountRow({
  label,
  amount,
  className = 'text-sm text-gray-900',
}: {
  label: string;
  amount: string;
  className?: string;
}) {
  return (
    <View className="flex-row justify-between gap-4">
      <Text className={className}>{label}</Text>
      <Text className={className}>{amount}</Text>
    </View>
  );
}

function Invoice({ user, appointmentId }: { user: AuthUser; appointmentId: string }) {
  const { data, error, refreshing, reload } = useAuthData<{ invoice: InvoiceData }>(
    user,
    `/api/records/invoices/${encodeURIComponent(appointmentId)}`
  );

  const [printError, setPrintError] = useState('');

  if (!data) {
    return <LoadStatus error={error} refreshing={refreshing} onRetry={reload} />;
  }

  const invoice = describeInvoice(data.invoice);

  const print = async () => {
    setPrintError('');

    try {
      await printHtml(invoiceHtml(data.invoice));
    } catch (error) {
      setPrintError(errorMessage(error, 'Could not print the invoice'));
    }
  };

  return (
    <Page>
      <Button title="Print or save as PDF" onPress={print} />
      <ErrorText message={printError} />

      <Section>
        <View className="flex-row items-start justify-between gap-4">
          <View>
            <Text role="heading" className="text-xl font-bold text-gray-900">
              Swasthik
            </Text>
            <Text className="text-sm text-gray-600">Invoice</Text>
          </View>
          <View className="shrink items-end">
            <Text className="text-sm font-semibold text-gray-900">{invoice.number}</Text>
            <Text className="text-sm text-gray-600">{invoice.issued}</Text>
          </View>
        </View>

        <View className="flex-row flex-wrap gap-4">
          <Party label="Provider" lines={invoice.provider} />
          <Party label="Billed to" lines={invoice.billedTo} />
        </View>

        <View className="flex-row items-start justify-between gap-4 border-y border-gray-200 py-3">
          <View className="flex-1">
            <Text className="text-sm font-medium text-gray-900">{invoice.service}</Text>
            {invoice.includes && (
              <Text className="text-sm text-gray-600">{invoice.includes}</Text>
            )}
            <Text className="text-sm text-gray-600">{invoice.when}</Text>
          </View>
          <Text className="text-sm text-gray-900">{invoice.price}</Text>
        </View>

        <View className="gap-2">
          {invoice.discount && (
            <AmountRow
              label={invoice.discount.label}
              amount={invoice.discount.amount}
              className="text-sm text-green-700"
            />
          )}
          {invoice.homeCollection && (
            <AmountRow
              label={invoice.homeCollection.label}
              amount={invoice.homeCollection.amount}
              className="text-sm text-gray-700"
            />
          )}
          <AmountRow
            label="Total"
            amount={invoice.total}
            className="text-base font-semibold text-gray-900"
          />
          <AmountRow label="Payment" amount={invoice.payment} className="text-sm text-gray-600" />
        </View>

        <Text className="text-xs text-gray-500">{invoice.note}</Text>
      </Section>
    </Page>
  );
}

export default function InvoiceScreen() {
  const { appointmentId } = useLocalSearchParams<{ appointmentId: string }>();

  return (
    <SignedIn
      message="Log in to see this invoice."
      next={`/records/invoices/${encodeURIComponent(appointmentId)}`}>
      {(user) => <Invoice user={user} appointmentId={appointmentId} />}
    </SignedIn>
  );
}
