import { Text, View } from 'react-native';

import { ownerScreen } from '@/components/partner/partner-provider';
import { Page } from '@/components/ui/page';
import { PageHeading, Section } from '@/components/ui/section';

const PLANNED = [
  'Working days',
  'Opening and closing time',
  'Break time',
  'Appointment slot length',
  'Holidays and closed dates',
  'Home sample collection hours',
];

function PartnerAvailability() {
  return (
    <Page>
      <PageHeading
        title="Availability"
        description="Manage when customers can book appointments at your centre."
      />

      <Section title="Coming soon">
        <Text className="text-sm text-gray-700">
          You&apos;ll soon be able to set your own booking slots here. Until then, customers can
          choose from Swasthik&apos;s standard time slots, 9:00 AM to 5:00 PM.
        </Text>

        <View className="gap-2">
          {PLANNED.map((item) => (
            <Text
              key={item}
              className="rounded border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-500">
              {item}
            </Text>
          ))}
        </View>
      </Section>
    </Page>
  );
}

export default ownerScreen(PartnerAvailability);
