import { NextResponse } from "next/server";

import { jsonError } from "@/lib/api/jsonError";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { connectDB } from "@/lib/mongodb/connection";
import { pricePackage } from "@/lib/packages/packageRules";

import Package from "@/models/package";
import Service from "@/models/service";
import Shop from "@/models/shop";
import ShopService from "@/models/shopservice";

/*
 * GET: every centre's packages, newest first, for admins to check names
 * and claims. live says whether customers can see it now.
 */

export async function GET() {
  try {
    await connectDB();

    const admin = await requireAdmin();

    if ("error" in admin) {
      return admin.error;
    }

    const packages = await Package.find().sort({ createdAt: -1 }).lean();

    const shopIds = [...new Set(packages.map((pkg) => String(pkg.shopId)))];

    const [shops, shopServices] = await Promise.all([
      Shop.find({ _id: { $in: shopIds } }).select("name status").lean(),
      ShopService.find({ shopId: { $in: shopIds } })
        .populate({ path: "serviceId", model: Service })
        .lean(),
    ]);

    return NextResponse.json({
      success: true,
      packages: packages.map((pkg) => {
        const shopId = String(pkg.shopId);

        const shop = shops.find((item) => String(item._id) === shopId);

        const priced = pricePackage(
          pkg,
          shopServices.filter((item) => String(item.shopId) === shopId)
        );

        return {
          _id: String(pkg._id),
          shop: { _id: shopId, name: shop?.name ?? "Deleted centre", status: shop?.status },
          name: pkg.name,
          description: pkg.description || "",
          price: pkg.price,
          validUntil: pkg.validUntil ?? null,
          isActive: pkg.isActive,
          hiddenByAdmin: pkg.hiddenByAdmin,
          tests: priced.tests.map((test) => test.name),
          separatePrice: priced.separatePrice,
          saving: priced.saving,
          live:
            pkg.isActive &&
            !pkg.hiddenByAdmin &&
            !priced.problem &&
            shop?.status === "approved",
          problem: priced.problem,
        };
      }),
    });
  } catch (error) {
    console.error("Admin packages error:", error);

    return jsonError("Failed to load packages", 500);
  }
}
