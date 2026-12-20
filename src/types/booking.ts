export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export const BOOKING_STATUS_STYLES: Record<BookingStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-700',
  completed: 'bg-gray-100 text-gray-700',
  cancelled: 'bg-red-100 text-red-700',
};

// Where the collector goes, for home sample collection.
export interface HomeAddress {
  addressLine: string;
  landmark?: string;
  pincode: string;
  phoneNumber: string;
}

// A booking as the customer sees it.
export interface Booking {
  _id: string;
  // The test's name, or the package's name.
  serviceName: string;
  shopName: string;
  // For a package: the tests in it.
  packageTests?: string[];
  // Missing on older bookings, which were all at the centre.
  collectionType?: 'centre' | 'home';
  homeAddress?: HomeAddress;
  // Included in finalPrice.
  homeCollectionFee?: number;
  appointmentDate: string;
  startTime: string;
  finalPrice: number;
  status: BookingStatus;
  cancelledBy?: 'customer' | 'shop';
  cancellationReason?: string;
}
