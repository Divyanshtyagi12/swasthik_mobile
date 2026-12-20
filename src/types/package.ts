import { PublicShop } from '@/types/publicShop';

/*
 * Packages: several of a centre's own tests, done in one visit, for one
 * price. The API works out separatePrice and saving from the centre's
 * real prices. See backend/src/lib/packages/packageRules.ts.
 */

export interface PackageTest {
  serviceId: string;
  name: string;
}

// As customers see it, in GET /api/shops/[shopId].
export interface PublicPackage {
  _id: string;
  shopId: string;
  name: string;
  description?: string;
  price: number;
  // Last day of the offer, as midnight UTC of that date.
  validUntil?: string;
  tests: PackageTest[];
  // The tests booked one by one, after each test's own discount.
  separatePrice: number;
  saving: number;
  durationMinutes: number;
  // Only when every test in it can be collected at home.
  homeCollection: boolean;
}

// GET /api/shops/[shopId]/packages/[packageId], for booking it.
export interface PackageDetails extends Omit<PublicPackage, 'shopId'> {
  shopId: Omit<PublicShop, 'services' | 'distanceKm' | 'offerCount'>;
}

export interface PackageDetailsResponse {
  data: PackageDetails;
}

// As its owner sees it, in GET /api/partner/shop/packages.
export interface OwnerPackage {
  _id: string;
  name: string;
  description: string;
  serviceIds: string[];
  price: number;
  validUntil: string | null;
  isActive: boolean;
  hiddenByAdmin: boolean;
  tests: PackageTest[];
  separatePrice: number;
  saving: number;
  // Why customers can't see it. null when they can (if it's on).
  problem: string | null;
}

// As admins see it, in GET /api/admin/packages.
export interface AdminPackage {
  _id: string;
  shop: { _id: string; name: string; status?: string };
  name: string;
  description: string;
  price: number;
  validUntil: string | null;
  isActive: boolean;
  hiddenByAdmin: boolean;
  tests: string[];
  separatePrice: number;
  saving: number;
  live: boolean;
  problem: string | null;
}

// "Save ₹400 (31%)".
export function savingPercent(pkg: { saving: number; separatePrice: number }) {
  return pkg.separatePrice > 0 ? Math.round((pkg.saving / pkg.separatePrice) * 100) : 0;
}
