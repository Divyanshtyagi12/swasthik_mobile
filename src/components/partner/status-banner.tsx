import { Text, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Section } from '@/components/ui/section';
import { SHOP_STATUS_LABELS, SHOP_STATUS_STYLES, ShopStatus } from '@/types/shop';

const STATUS_MESSAGES: Record<ShopStatus, string> = {
  draft:
    "Your application hasn't been submitted yet. Fill in your details, upload your documents and add your tests, then submit it for review.",
  pending:
    "Your application has been submitted and is waiting for review. Customers can't see your centre yet.",
  under_review:
    "Our team is reviewing your documents and details. Customers can't see your centre yet.",
  approved:
    'Your centre is live. Customers can find it and book your tests. You can keep your tests and prices up to date on My Tests.',
  rejected:
    'Your application needs changes before it can be approved. Update it and submit it again.',
  suspended:
    'Your centre is temporarily hidden from customers. Contact Swasthik support for details.',
};

export function StatusBanner({ status, reviewNote }: { status: ShopStatus; reviewNote?: string }) {
  return (
    <Section>
      <View className="flex-row items-center gap-3">
        <Text className="text-sm text-gray-600">Application status</Text>
        <Badge label={SHOP_STATUS_LABELS[status]} className={SHOP_STATUS_STYLES[status]} />
      </View>

      <Text className="text-sm text-gray-700">{STATUS_MESSAGES[status]}</Text>

      {reviewNote && (status === 'rejected' || status === 'suspended') ? (
        <Text className="rounded bg-red-50 p-3 text-sm text-red-800">
          <Text className="font-medium">Reviewer&apos;s note:</Text> {reviewNote}
        </Text>
      ) : null}
    </Section>
  );
}
