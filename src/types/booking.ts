export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export const BOOKING_STATUS_STYLES: Record<BookingStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-700',
  completed: 'bg-gray-100 text-gray-700',
  cancelled: 'bg-red-100 text-red-700',
};

// A booking as the customer sees it.
export interface Booking {
  _id: string;
  serviceName: string;
  shopName: string;
  appointmentDate: string;
  startTime: string;
  finalPrice: number;
  status: BookingStatus;
  cancelledBy?: 'customer' | 'shop';
  cancellationReason?: string;
}
