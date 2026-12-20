import mongoose from "mongoose";

import { jsonError } from "@/lib/api/jsonError";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { connectDB } from "@/lib/mongodb/connection";
import {
  PACKAGE_MAX_ACTIVE,
  pricePackage,
  type ShopServiceForPackage,
  type StoredPackage,
} from "@/lib/packages/packageRules";
import { getOwnerShop } from "@/lib/shops/getOwnerShop";

import Package from "@/models/package";
import Service from "@/models/service";
import ShopService from "@/models/shopservice";

/*
 * The logged-in owner's shop and its tests, for the package routes.
 */

export async function loadOwnerPackages() {
  await connectDB();

  const user = await getCurrentUser();

  if (!user) {
    return { error: jsonError("Authentication required", 401) };
  }

  const shop = await getOwnerShop(user._id).lean();

  if (!shop) {
    return { error: jsonError("You haven't started an application", 404) };
  }

  if (shop.status === "suspended") {
    return { error: jsonError("Your shop is suspended", 403) };
  }

  const shopServices = await ShopService.find({ shopId: shop._id })
    .populate({ path: "serviceId", model: Service })
    .lean();

  return { shop, shopServices };
}

type OwnerShopServices = ShopServiceForPackage[];

// A package as its owner sees it: with prices, and why it's hidden if it is.
export function toOwnerPackage(
  pkg: StoredPackage & { createdAt?: Date },
  shopServices: OwnerShopServices
) {
  const priced = pricePackage(pkg, shopServices);

  return {
    _id: String(pkg._id),
    name: pkg.name,
    description: pkg.description || "",
    serviceIds: pkg.serviceIds.map(String),
    price: pkg.price,
    validUntil: pkg.validUntil ?? null,
    isActive: pkg.isActive,
    hiddenByAdmin: pkg.hiddenByAdmin,
    tests: priced.tests.map(({ serviceId, name }) => ({ serviceId, name })),
    separatePrice: priced.separatePrice,
    saving: priced.saving,
    problem: pkg.hiddenByAdmin
      ? "Hidden by Swasthik. Contact support to have it shown again."
      : priced.problem,
  };
}

/*
 * Checks a package the owner wants customers to see. Returns the error
 * message, or null if it's fine.
 */

export async function checkLivePackage(
  pkg: { _id?: unknown; shopId: mongoose.Types.ObjectId } & StoredPackage,
  shopServices: OwnerShopServices
) {
  // Tests must be on the centre's own list and available now.
  const offered = new Set(
    shopServices
      .filter((shopService) => shopService.isAvailable && shopService.serviceId)
      .map((shopService) => String((shopService.serviceId as { _id: unknown })._id))
  );

  if (pkg.serviceIds.some((id) => !offered.has(String(id)))) {
    return "Choose tests that your centre offers and has marked available";
  }

  const { problem } = pricePackage(pkg, shopServices);

  if (problem) {
    return problem;
  }

  const active = await Package.countDocuments({
    shopId: pkg.shopId,
    isActive: true,
    ...(pkg._id ? { _id: { $ne: pkg._id } } : {}),
  });

  if (active >= PACKAGE_MAX_ACTIVE) {
    return `You can have up to ${PACKAGE_MAX_ACTIVE} packages on at a time. Turn one off first.`;
  }

  return null;
}
