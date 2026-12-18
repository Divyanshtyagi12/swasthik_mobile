// Shared by the models and the browser, so nothing here may import mongoose.

/*
 * Health concerns customers browse tests by. A test can have several,
 * e.g. a lipid profile is a heart test and part of a full body checkup.
 * The app has the same list, with icons: src/lib/catalogue/concerns.ts.
 */

export const CONCERNS = [
  "full-body",
  "blood",
  "diabetes",
  "heart",
  "thyroid",
  "vitamins",
  "women",
  "scans",
] as const;

export type Concern = (typeof CONCERNS)[number];

export const CONCERN_LABELS: Record<Concern, string> = {
  "full-body": "Full body checkups",
  blood: "Blood tests",
  diabetes: "Diabetes",
  heart: "Heart",
  thyroid: "Thyroid",
  vitamins: "Vitamins",
  women: "Women's health",
  scans: "Scans & X-rays",
};
