/*
 * Health concerns customers browse tests by. The backend has the same
 * list: backend/src/types/concerns.ts. Each test is tagged with any number
 * of them in the admin panel's Test catalogue.
 */

export const CONCERNS = [
  'full-body',
  'blood',
  'diabetes',
  'heart',
  'thyroid',
  'vitamins',
  'women',
  'scans',
] as const;

export type Concern = (typeof CONCERNS)[number];

export interface ConcernInfo {
  label: string;
  // One line under the title on the category page.
  description: string;
  // An asset from require(), for expo-image.
  icon: number;
  // The tile's background.
  tileClass: string;
}

export const CONCERN_INFO: Record<Concern, ConcernInfo> = {
  'full-body': {
    label: 'Full body checkups',
    description: 'Packages that check many things at once.',
    icon: require('@/assets/images/concern-full-body.svg'),
    tileClass: 'bg-blue-50',
  },
  blood: {
    label: 'Blood tests',
    description: 'Common blood tests, from blood counts to sugar levels.',
    icon: require('@/assets/images/concern-blood.svg'),
    tileClass: 'bg-red-50',
  },
  diabetes: {
    label: 'Diabetes',
    description: 'Tests that check and track blood sugar.',
    icon: require('@/assets/images/concern-diabetes.svg'),
    tileClass: 'bg-orange-50',
  },
  heart: {
    label: 'Heart',
    description: 'Tests that check your heart and cholesterol.',
    icon: require('@/assets/images/concern-heart.svg'),
    tileClass: 'bg-rose-50',
  },
  thyroid: {
    label: 'Thyroid',
    description: 'Tests that check how your thyroid is working.',
    icon: require('@/assets/images/concern-thyroid.svg'),
    tileClass: 'bg-violet-50',
  },
  vitamins: {
    label: 'Vitamins',
    description: 'Tests for vitamin levels, such as vitamin D and B12.',
    icon: require('@/assets/images/concern-vitamins.svg'),
    tileClass: 'bg-amber-50',
  },
  women: {
    label: "Women's health",
    description: 'Tests for hormones, PCOD and pregnancy.',
    icon: require('@/assets/images/concern-women.svg'),
    tileClass: 'bg-pink-50',
  },
  scans: {
    label: 'Scans & X-rays',
    description: 'X-rays, ultrasounds and other scans.',
    icon: require('@/assets/images/concern-scans.svg'),
    tileClass: 'bg-slate-100',
  },
};

export const isConcern = (value: unknown): value is Concern =>
  typeof value === 'string' && (CONCERNS as readonly string[]).includes(value);

// The concerns that at least one of these tests is tagged with, in order.
export function concernsIn(tests: { concerns?: string[] }[]): Concern[] {
  const found = new Set(tests.flatMap((test) => test.concerns ?? []));

  return CONCERNS.filter((concern) => found.has(concern));
}
