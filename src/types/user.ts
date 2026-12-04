// Returned by /api/auth/sync and /api/auth/profile.
export interface UserProfile {
  _id: string;
  name?: string;
  email?: string;
  phoneNumber?: string;
  role: 'customer' | 'shop_owner' | 'shop_manager' | 'shop_staff' | 'admin';
  createdAt: string;
}
