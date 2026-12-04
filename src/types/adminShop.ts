import { ShopOwnerSummary, ShopRecord } from '@/types/shop';

// A shop as the admin API returns it.
export interface AdminShop extends ShopRecord {
  ownerId: ShopOwnerSummary | null;
}
