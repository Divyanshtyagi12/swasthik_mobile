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
  serviceId: CatalogueService;
}

export interface PublicShop {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  phoneNumber: string;
  address: ShopAddress;
  services: PublicShopService[];
  // Only when the customer has shared their location and the shop has
  // a map pin.
  distanceKm: number | null;
}

export interface ShopsResponse {
  shops: PublicShop[];
  popular?: string[];
}

// GET /api/shops/[shopId]: one centre, for its profile page.
export interface ShopProfile extends Omit<PublicShop, 'distanceKm'> {
  email?: string;
  businessType?: BusinessType;
  homeCollection?: boolean;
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
