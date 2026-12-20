import mongoose from "mongoose";
import { z } from "zod";

/*
 * Packages: several of a centre's own tests, done in one visit, for one
 * price. Customers only see a package that:
 *   - the owner has turned on, and an admin hasn't hidden,
 *   - has at least 2 tests, all still offered by the centre,
 *   - costs less than its tests booked separately,
 *   - hasn't passed its "valid until" date.
 * The saving is always worked out here from the centre's real prices,
 * so a package can't show a made-up "Save ₹500".
 */

export const PACKAGE_MIN_TESTS = 2;

export const PACKAGE_MAX_TESTS = 20;

// Keeps centre profiles from filling up with offers.
export const PACKAGE_MAX_ACTIVE = 10;

const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;

// "2026-12-18": today's date in India, where all centres are.
export function todayInIndia() {
  return new Date(Date.now() + INDIA_OFFSET_MS).toISOString().slice(0, 10);
}

// An offer runs to the end of its last day.
export function hasExpired(validUntil?: Date | null) {
  return Boolean(validUntil) && validUntil!.toISOString().slice(0, 10) < todayInIndia();
}

const round2 = (amount: number) => Math.round(amount * 100) / 100;

/*
 * Pricing
 */

// A ShopService with its catalogue test populated, as .lean() returns it.
export interface ShopServiceForPackage {
  serviceId: unknown;
  price: number;
  discountPercentage?: number;
  durationMinutes: number;
  isAvailable: boolean;
  homeCollection?: boolean;
}

export interface PackageForPricing {
  serviceIds: (mongoose.Types.ObjectId | string)[];
  price: number;
  validUntil?: Date | null;
}

export interface PricedTest {
  serviceId: string;
  name: string;
  // What the test costs on its own, after the centre's discount.
  price: number;
  durationMinutes: number;
  // Whether the sample can be collected at home.
  homeCollection: boolean;
}

function populatedTest(serviceId: unknown) {
  const test = serviceId as { _id?: unknown; name?: unknown } | null;

  return test && typeof test.name === "string"
    ? { id: String(test._id), name: test.name }
    : null;
}

export function pricePackage(
  pkg: PackageForPricing,
  shopServices: ShopServiceForPackage[]
) {
  const offered = new Map<string, PricedTest>();

  for (const shopService of shopServices) {
    const test = populatedTest(shopService.serviceId);

    if (test && shopService.isAvailable) {
      const discount = shopService.discountPercentage || 0;

      offered.set(test.id, {
        serviceId: test.id,
        name: test.name,
        // Same calculation as a single-test booking.
        price: shopService.price - (shopService.price * discount) / 100,
        durationMinutes: shopService.durationMinutes,
        homeCollection: shopService.homeCollection !== false,
      });
    }
  }

  const tests = pkg.serviceIds.flatMap((id) => offered.get(String(id)) ?? []);

  const separatePrice = round2(tests.reduce((sum, test) => sum + test.price, 0));

  const problem =
    tests.length < pkg.serviceIds.length
      ? "A test in this package is no longer on your list"
      : tests.length < PACKAGE_MIN_TESTS
        ? `A package needs at least ${PACKAGE_MIN_TESTS} tests`
        : pkg.price >= separatePrice
          ? `The package price must be less than the tests booked separately (₹${separatePrice})`
          : hasExpired(pkg.validUntil)
            ? "The offer has ended"
            : null;

  return {
    tests,
    separatePrice,
    saving: round2(Math.max(separatePrice - pkg.price, 0)),
    durationMinutes: tests.reduce((sum, test) => sum + test.durationMinutes, 0),
    // Why customers can't see it, in words for the owner. null when fine.
    problem,
  };
}

export interface StoredPackage extends PackageForPricing {
  _id: mongoose.Types.ObjectId | string;
  shopId: mongoose.Types.ObjectId | string;
  name: string;
  description?: string;
  isActive: boolean;
  hiddenByAdmin: boolean;
}

/*
 * A package as customers see it, or null if they shouldn't see it.
 */

export function toPublicPackage(
  pkg: StoredPackage,
  shopServices: ShopServiceForPackage[]
) {
  if (!pkg.isActive || pkg.hiddenByAdmin) {
    return null;
  }

  const priced = pricePackage(pkg, shopServices);

  if (priced.problem) {
    return null;
  }

  return {
    _id: String(pkg._id),
    shopId: String(pkg.shopId),
    name: pkg.name,
    description: pkg.description || undefined,
    price: pkg.price,
    validUntil: pkg.validUntil ?? undefined,
    tests: priced.tests.map(({ serviceId, name }) => ({ serviceId, name })),
    separatePrice: priced.separatePrice,
    saving: priced.saving,
    durationMinutes: priced.durationMinutes,
    // Only when every test in it can be collected at home.
    homeCollection: priced.tests.every((test) => test.homeCollection),
  };
}

export type PublicPackage = NonNullable<ReturnType<typeof toPublicPackage>>;

// Cheapest first, so small offers aren't buried under full-body checkups.
export function publicPackages(
  packages: StoredPackage[],
  shopServices: ShopServiceForPackage[]
) {
  return packages
    .flatMap((pkg) => toPublicPackage(pkg, shopServices) ?? [])
    .sort((a, b) => a.price - b.price);
}

// What the database should return for customers to see.
export const LIVE_PACKAGE_FILTER = { isActive: true, hiddenByAdmin: false };

/*
 * Form validation
 */

const name = z
  .string({ error: "Package name is required" })
  .trim()
  .min(3, "Package name is too short")
  .max(80, "Package name is too long");

const description = z
  .string()
  .trim()
  .max(300, "Description is too long (300 characters at most)");

const serviceIds = z
  .array(
    z.string().refine(mongoose.isValidObjectId, "Choose tests from your list"),
    { error: "Choose the tests in this package" }
  )
  .min(PACKAGE_MIN_TESTS, `Choose at least ${PACKAGE_MIN_TESTS} tests`)
  .max(PACKAGE_MAX_TESTS, `A package can have at most ${PACKAGE_MAX_TESTS} tests`)
  .refine((ids) => new Set(ids).size === ids.length, "Each test can be added once");

const price = z.coerce
  .number({ error: "Enter the package price" })
  .min(1, "Enter the package price")
  .max(200000, "The package price is too high");

// "" or null clears the date.
const validUntil = z
  .union([
    z.literal(""),
    z.null(),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter the end date as YYYY-MM-DD"),
  ])
  .transform((value) => (value ? new Date(`${value}T00:00:00.000Z`) : null))
  .refine((date) => !date || !Number.isNaN(date.getTime()), "Enter a real end date")
  .refine((date) => !hasExpired(date), "The end date has already passed");

export const packageSchema = z.object({
  name,
  description: description.optional(),
  serviceIds,
  price,
  validUntil: validUntil.optional(),
  isActive: z.boolean().optional(),
});

// Fields left out stay as they are.
export const packageUpdateSchema = z
  .object({
    name,
    description,
    serviceIds,
    price,
    validUntil,
    isActive: z.boolean(),
  })
  .partial();
