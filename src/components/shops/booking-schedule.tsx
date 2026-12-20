import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, Text, View } from 'react-native';

import { TimeSlots } from '@/components/shops/time-slots';
import { Calendar } from '@/components/ui/calendar';
import { Section } from '@/components/ui/section';
import { todayInIndia } from '@/lib/dates';
import { formatDate, formatRupees } from '@/lib/format';
import { describeDays, describeHours } from '@/lib/shops/homeVisit';
import { homeVisitFee, homeVisitOrDefault, weekdayOf } from '@/types/homeVisit';
import { PublicShop } from '@/types/publicShop';

export type Visit = 'centre' | 'home';

// The booking can be at home: the centre offers it and the test allows it.
export function canBookAtHome(shop: Pick<PublicShop, 'homeCollection'>, testAllows: boolean) {
  return Boolean(shop.homeCollection) && testAllows;
}

function VisitOption({
  selected,
  icon,
  title,
  detail,
  note,
  onPress,
}: {
  selected: boolean;
  icon: SymbolViewProps['name'];
  title: string;
  detail: string;
  note?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      role="radio"
      aria-checked={selected}
      accessibilityLabel={`${title}. ${detail}${note ? `. ${note}` : ''}`}
      onPress={onPress}
      className={`min-w-64 flex-1 flex-row gap-3 rounded-xl border-2 p-4 ${
        selected ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white active:bg-gray-50'
      }`}>
      <SymbolView name={icon} tintColor={selected ? '#2563eb' : '#6b7280'} size={26} />
      <View className="flex-1 gap-0.5">
        <Text className="text-base font-semibold text-gray-900">{title}</Text>
        <Text className="text-sm text-gray-600">{detail}</Text>
        {note ? <Text className="text-sm font-medium text-green-700">{note}</Text> : null}
      </View>
    </Pressable>
  );
}

/*
 * Where, which day and what time: the first step of booking a test or a
 * package. Home collection is offered only when homeAllowed.
 */

export function BookingSchedule({
  shop,
  homeAllowed,
  amount,
  lastDay,
  visit,
  onVisitChange,
  date,
  onDateChange,
  time,
  onTimeChange,
}: {
  shop: Pick<PublicShop, '_id' | 'address' | 'homeCollection' | 'homeVisit'>;
  homeAllowed: boolean;
  // What the tests cost, for working out the collection fee.
  amount: number;
  // The last day that can be booked, such as when an offer ends.
  lastDay?: string;
  visit: Visit;
  onVisitChange: (visit: Visit) => void;
  date: string;
  onDateChange: (date: string) => void;
  time: string;
  onTimeChange: (time: string) => void;
}) {
  const today = todayInIndia();

  const homeVisit = homeVisitOrDefault(shop.homeVisit);
  const fee = homeVisitFee(homeVisit, amount);

  const atHome = homeAllowed && visit === 'home';

  return (
    <>
      {homeAllowed && (
        <Section title="Where should the sample be taken?">
          <View role="radiogroup" className="flex-row flex-wrap gap-3">
            <VisitOption
              selected={!atHome}
              icon={{ ios: 'building.2.fill', android: 'apartment', web: 'apartment' }}
              title="Visit the centre"
              detail={`${shop.address.addressLine}, ${shop.address.city}`}
              onPress={() => onVisitChange('centre')}
            />
            <VisitOption
              selected={atHome}
              icon={{ ios: 'house.fill', android: 'home', web: 'home' }}
              title="Home sample collection"
              detail={`${describeDays(homeVisit.days)}, ${describeHours(homeVisit.slots)}`}
              note={fee === 0 ? 'Free collection' : `+ ${formatRupees(fee)} collection fee`}
              onPress={() => onVisitChange('home')}
            />
          </View>
        </Section>
      )}

      <Section title="Select Date">
        <Calendar
          // Starts again on switching, since the open days differ.
          key={visit}
          value={date}
          min={today}
          max={lastDay}
          isClosed={atHome ? (day) => !homeVisit.days.includes(weekdayOf(day)) : undefined}
          initialDate={today}
          onChange={(value) => {
            onDateChange(value);
            onTimeChange('');
          }}
        />
      </Section>

      {date !== '' && (
        <Section
          title={`Select ${atHome ? 'Collector Arrival Time' : 'Time'} for ${formatDate(date, 'UTC')}`}>
          <TimeSlots
            key={`${visit} ${date}`}
            shopId={shop._id}
            date={date}
            value={time}
            onChange={onTimeChange}
            atHome={atHome}
            slots={atHome ? homeVisit.slots : undefined}
          />
          {atHome && (
            <Text className="text-sm text-gray-600">
              You&apos;ll add your address and phone number on the next step, so the collector can
              find and reach you.
            </Text>
          )}
        </Section>
      )}
    </>
  );
}
