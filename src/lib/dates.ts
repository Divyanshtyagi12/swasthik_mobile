const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;

// Today in India, as YYYY-MM-DD.
export function todayInIndia() {
  return new Date(Date.now() + INDIA_OFFSET_MS).toISOString().slice(0, 10);
}

export function isDateString(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  );
}
