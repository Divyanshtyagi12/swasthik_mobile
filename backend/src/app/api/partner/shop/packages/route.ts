import { NextResponse } from "next/server";

import { jsonError } from "@/lib/api/jsonError";
import {
  checkLivePackage,
  loadOwnerPackages,
  toOwnerPackage,
} from "@/lib/packages/ownerPackages";
import { packageSchema } from "@/lib/packages/packageRules";
import { firstIssue } from "@/lib/shops/shopRules";

import Package from "@/models/package";

/*
 * GET: the owner's packages, newest first, each with its prices and,
 * if customers can't see it, the reason why.
 */

export async function GET() {
  try {
    const loaded = await loadOwnerPackages();

    if ("error" in loaded) {
      return loaded.error;
    }

    const { shop, shopServices } = loaded;

    const packages = await Package.find({ shopId: shop._id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      packages: packages.map((pkg) => toOwnerPackage(pkg, shopServices)),
    });
  } catch (error) {
    console.error("Packages list error:", error);

    return jsonError("Failed to load your packages", 500);
  }
}

/*
 * POST: create a package. One that's turned on must pass the same
 * checks customers are shown packages by.
 */

export async function POST(request: Request) {
  try {
    const loaded = await loadOwnerPackages();

    if ("error" in loaded) {
      return loaded.error;
    }

    const { shop, shopServices } = loaded;

    const parsed = packageSchema.safeParse(
      await request.json().catch(() => null)
    );

    if (!parsed.success) {
      return jsonError(firstIssue(parsed.error), 400);
    }

    const { validUntil, isActive = true, ...fields } = parsed.data;

    const pkg = new Package({
      ...fields,
      shopId: shop._id,
      validUntil: validUntil ?? undefined,
      isActive,
      hiddenByAdmin: false,
    });

    if (pkg.isActive) {
      const problem = await checkLivePackage(pkg, shopServices);

      if (problem) {
        return jsonError(problem, 400);
      }
    }

    await pkg.save();

    return NextResponse.json(
      { success: true, package: toOwnerPackage(pkg.toObject(), shopServices) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Package create error:", error);

    return jsonError("Failed to create the package", 500);
  }
}
