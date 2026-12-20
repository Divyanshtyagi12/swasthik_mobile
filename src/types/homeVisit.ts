// Home sample collection. Shared by the API and the app: keep the copies in
// backend/src/types/homeVisit.ts and src/types/homeVisit.ts the same.
// Nothing here may import mongoose or React Native.

// Times a centre can offer collectors at, India time, 24-hour.
export const HOME_SLOTS = [
  '06:00',
  '07:00',
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
] as const;

// Sunday is 0, as Date.getUTCDay() counts.
export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const HOME_PER_SLOT_MAX = 20;

export const HOME_PINCODES_MAX = 50;

// A centre's home collection settings. Whether it offers home collection
// at all is the shop's homeCollection flag.
export interface HomeVisit {
  // Charged on top of the tests. 0 means free.
  fee: number;
  // Free when the tests come to at least this much. 0 means never.
  freeAbove: number;
  // Weekdays, Sunday = 0.
  days: number[];
  // Start times from HOME_SLOTS.
  slots: string[];
  // How many homes the centre can visit at the same time.
  perSlot: number;
  // 6-digit PIN codes served. Empty means the centre's own PIN code.
  pincodes: string[];
}

// For centres that said yes to home collection before these settings.
export const DEFAULT_HOME_VISIT: HomeVisit = {
  fee: 0,
  freeAbove: 0,
  days: [1, 2, 3, 4, 5, 6],
  slots: ['07:00', '08:00', '09:00', '10:00'],
  perSlot: 1,
  pincodes: [],
};

export function homeVisitOrDefault(homeVisit?: Partial<HomeVisit> | null): HomeVisit {
  return { ...DEFAULT_HOME_VISIT, ...homeVisit };
}

// The collection fee for tests costing `amount`.
export function homeVisitFee(homeVisit: HomeVisit, amount: number) {
  return homeVisit.freeAbove > 0 && amount >= homeVisit.freeAbove ? 0 : homeVisit.fee;
}

export function servedPincodes(homeVisit: HomeVisit, shopPincode: string) {
  return homeVisit.pincodes.length > 0 ? homeVisit.pincodes : [shopPincode];
}

// '2026-12-20' -> 0 (Sunday).
export function weekdayOf(date: string) {
  return new Date(`${date.slice(0, 10)}T00:00:00Z`).getUTCDay();
}
