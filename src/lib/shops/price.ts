/*
 * What the customer pays. Must match the calculation in the API's
 * POST /api/appointments, which sets the price of the booking.
 */

export function discountedPrice(price: number, discountPercentage = 0) {
  return price - (price * discountPercentage) / 100;
}
