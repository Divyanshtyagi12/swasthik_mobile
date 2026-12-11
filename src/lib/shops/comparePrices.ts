import { discountedPrice } from '@/lib/shops/price';
import { PublicShop, PublicShopService } from '@/types/publicShop';
import { CatalogueService } from '@/types/shop';

// One centre's price for a test.
export interface Offer {
  shop: PublicShop;
  shopService: PublicShopService;
  // What the customer pays, after the discount.
  finalPrice: number;
  // How much more that is than the cheapest centre. 0 for the cheapest.
  extra: number;
}

export interface TestPrices {
  test: CatalogueService;
  // Cheapest first, and the nearest first among equal prices.
  offers: [Offer, ...Offer[]];
}

const toPaise = (amount: number) => Math.round(amount * 100);

const byDistance = (a: Offer, b: Offer) =>
  (a.shop.distanceKm ?? Infinity) - (b.shop.distanceKm ?? Infinity) || 0;

export const nearestFirst = (offers: Offer[]) => [...offers].sort(byDistance);

/*
 * Groups every centre's tests by test. Compares what customers pay, as the
 * lowest listed price isn't always the lowest after discounts.
 */

export function comparePrices(shops: PublicShop[]): TestPrices[] {
  const groups = new Map<string, { test: CatalogueService; offers: Offer[] }>();

  for (const shop of shops) {
    for (const shopService of shop.services) {
      const test = shopService.serviceId;

      // Null if the test has been removed from the catalogue.
      if (!test) {
        continue;
      }

      const group = groups.get(test._id) ?? { test, offers: [] };

      const finalPrice =
        toPaise(discountedPrice(shopService.price, shopService.discountPercentage)) / 100;

      group.offers.push({ shop, shopService, finalPrice, extra: 0 });
      groups.set(test._id, group);
    }
  }

  return [...groups.values()]
    .map(({ test, offers }) => {
      const [first, ...rest] = offers.sort(
        (a, b) => a.finalPrice - b.finalPrice || byDistance(a, b)
      );

      return {
        test,
        offers: [
          first,
          ...rest.map((offer) => ({
            ...offer,
            extra: toPaise(offer.finalPrice - first.finalPrice) / 100,
          })),
        ] as [Offer, ...Offer[]],
      };
    })
    .sort((a, b) => a.test.name.localeCompare(b.test.name));
}
