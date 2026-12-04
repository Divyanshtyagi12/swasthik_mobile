// Pass timeZone "UTC" for appointment dates, which are stored as midnight
// UTC of the booked day.
export function formatDate(date?: string | Date, timeZone?: string) {
  return date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone,
      })
    : "";
}

export function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";

  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
}

// 1250 -> "₹1,250", 224.1 -> "₹224.10"
export function formatRupees(amount: number) {
  const digits = Number.isInteger(amount) ? 0 : 2;

  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

export function formatFileSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
