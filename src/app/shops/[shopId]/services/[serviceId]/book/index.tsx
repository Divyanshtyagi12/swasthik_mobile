import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ServiceSummary } from '@/components/shops/service-summary';
import { TimeSlots } from '@/components/shops/time-slots';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { LoadStatus } from '@/components/ui/feedback';
import { Page } from '@/components/ui/page';
import { PageHeading, Section } from '@/components/ui/section';
import { todayInIndia } from '@/lib/dates';
import { formatDate } from '@/lib/format';
import { useShopService } from '@/lib/shops/useShopService';

export default function BookScreen() {
  const { shopId, serviceId } = useLocalSearchParams<{ shopId: string; serviceId: string }>();

  const { data, error, loading, reload } = useShopService(shopId, serviceId);

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  if (!data) {
    return <LoadStatus error={error} refreshing={loading} onRetry={reload} />;
  }

  const today = todayInIndia();

  return (
    <Page>
      <PageHeading
        title="Book Your Appointment"
        description="Select a date and time for your appointment."
      />

      <ServiceSummary service={data} />

      <Section title="Select Date">
        <Calendar
          value={date}
          min={today}
          initialDate={today}
          onChange={(value) => {
            setDate(value);
            setTime('');
          }}
        />
      </Section>

      {date !== '' && (
        <Section title={`Select Time for ${formatDate(date, 'UTC')}`}>
          <TimeSlots key={date} shopId={shopId} date={date} value={time} onChange={setTime} />
        </Section>
      )}

      <Button
        title="Continue to Confirmation"
        disabled={!date || !time}
        onPress={() =>
          router.push({
            pathname: '/shops/[shopId]/services/[serviceId]/book/confirm',
            params: { shopId, serviceId, date, time },
          })
        }
      />
    </Page>
  );
}
