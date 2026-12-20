import type { HomeVisit } from '@/types/homeVisit';
import type { PublicPackage } from '@/types/package';
import { BusinessType, CatalogueService, ShopAddress } from '@/types/shop';

/*
 * Shapes returned by GET /api/shops, which customers see without
 * logging in.
 */

export interface PublicShopService {
  _id: string;
  price: number;
  durationMinutes: number;
  discountPercentage?: number;
  // Whether the sample can be collected at home. Missing means yes.
  homeCollection?: boolean;
  serviceId: CatalogueService;
}

export interface PublicShop {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  phoneNumber: string;
  address: ShopAddress;
  // Whether the centre offers home sample collection, and its terms.
  homeCollection?: boolean;
  homeVisit?: HomeVisit;
  services: PublicShopService[];
  // Only when the customer has shared their location and the shop has
  // a map pin.
  distanceKm: number | null;
  // How many packages the centre has on offer.
  offerCount?: number;
}

export interface ShopsResponse {
  shops: PublicShop[];
  popular?: string[];
}

// GET /api/shops/[shopId]: one centre, for its profile page.
export interface ShopProfile extends Omit<PublicShop, 'distanceKm' | 'offerCount'> {
  packages?: PublicPackage[];
  email?: string;
  businessType?: BusinessType;
}

export interface ShopProfileResponse {
  shop: ShopProfile;
}

// GET /api/shops/[shopId]/services/[serviceId]: one test at one centre.
export interface ShopServiceDetails extends PublicShopService {
  shopId: Omit<PublicShop, 'services' | 'distanceKm'>;
}

export interface ShopServiceResponse {
  data: ShopServiceDetails;
}
