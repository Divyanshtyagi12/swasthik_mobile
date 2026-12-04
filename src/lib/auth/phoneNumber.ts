// Accepts Indian numbers without a country code, otherwise requires E.164.
export function normalizePhoneNumber(input: string) {
  const value = input.replace(/[\s()-]/g, '');

  if (/^0?[6-9]\d{9}$/.test(value)) {
    return `+91${value.slice(-10)}`;
  }

  return /^\+[1-9]\d{7,14}$/.test(value) ? value : null;
}
