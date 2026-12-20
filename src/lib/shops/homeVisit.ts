import { formatRupees, formatTime } from '@/lib/format';
import { type HomeVisit, WEEKDAY_LABELS } from '@/types/homeVisit';

/*
 * Home collection terms in words, for badges and the centre's page.
 */

// "Free", "₹100" or "₹100, free above ₹999".
export function describeHomeFee(homeVisit: HomeVisit) {
  if (homeVisit.fee === 0) {
    return 'Free';
  }

  return homeVisit.freeAbove > 0
    ? `${formatRupees(homeVisit.fee)}, free above ${formatRupees(homeVisit.freeAbove)}`
    : formatRupees(homeVisit.fee);
}

// "Every day", "Mon to Sat" or "Mon, Wed, Fri".
export function describeDays(days: number[]) {
  // Monday first, as people say it.
  const sorted = [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));

  if (sorted.length === 7) {
    return 'Every day';
  }

  const positions = sorted.map((day) => (day + 6) % 7);
  const inARow = positions.every((position, index) => index === 0 || position === positions[index - 1] + 1);

  return inARow && sorted.length > 2
    ? `${WEEKDAY_LABELS[sorted[0]]} to ${WEEKDAY_LABELS[sorted[sorted.length - 1]]}`
    : sorted.map((day) => WEEKDAY_LABELS[day]).join(', ');
}

// "7:00 AM to 10:00 AM" (collectors arrive from the first to the last).
export function describeHours(slots: string[]) {
  if (slots.length === 0) {
    return '';
  }

  const sorted = [...slots].sort();

  return sorted.length === 1
    ? formatTime(sorted[0])
    : `${formatTime(sorted[0])} to ${formatTime(sorted[sorted.length - 1])}`;
}

// "Free home collection" or "Home collection ₹100", for badges.
export function homeCollectionBadge(homeVisit: HomeVisit) {
  return homeVisit.fee === 0
    ? 'Free home collection'
    : homeVisit.freeAbove > 0
      ? `Home collection ${formatRupees(homeVisit.fee)} · free above ${formatRupees(homeVisit.freeAbove)}`
      : `Home collection ${formatRupees(homeVisit.fee)}`;
}
