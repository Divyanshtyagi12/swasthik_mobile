import mongoose from "mongoose";
import { NextResponse } from "next/server";

import { jsonError } from "@/lib/api/jsonError";
import {
  checkLivePackage,
  loadOwnerPackages,
  toOwnerPackage,
} from "@/lib/packages/ownerPackages";
import { packageUpdateSchema } from "@/lib/packages/packageRules";
import { firstIssue } from "@/lib/shops/shopRules";

import Package from "@/models/package";

interface RouteParams {
  params: Promise<{
    packageId: string;
  }>;
}

/*
 * PATCH: change a package, or turn it on or off. Turning a package off
 * always works; anything that leaves it on is checked again.
 */

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { packageId } = await params;

    const loaded = await loadOwnerPackages();

    if ("error" in loaded) {
      return loaded.error;
    }

    const { shop, shopServices } = loaded;

    const pkg = mongoose.isValidObjectId(packageId)
      ? await Package.findOne({ _id: packageId, shopId: shop._id })
      : null;

    if (!pkg) {
      return jsonError("Package not found", 404);
    }

    const parsed = packageUpdateSchema.safeParse(
      await request.json().catch(() => null)
    );

    if (!parsed.success) {
      return jsonError(firstIssue(parsed.error), 400);
    }

    const { validUntil, ...fields } = parsed.data;

    pkg.set(fields);

    if (validUntil !== undefined) {
      pkg.set("validUntil", validUntil ?? undefined);
    }

    if (pkg.isActive) {
      const problem = await checkLivePackage(pkg, shopServices);

      if (problem) {
        return jsonError(problem, 400);
      }
    }

    await pkg.save();

    return NextResponse.json({
      success: true,
      package: toOwnerPackage(pkg.toObject(), shopServices),
    });
  } catch (error) {
    console.error("Package update error:", error);

    return jsonError("Failed to update the package", 500);
  }
}

/*
 * DELETE: remove a package. Past bookings keep their own copy of the
 * package's name, tests and price, so they aren't affected.
 */

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { packageId } = await params;

    const loaded = await loadOwnerPackages();

    if ("error" in loaded) {
      return loaded.error;
    }

    const result = mongoose.isValidObjectId(packageId)
      ? await Package.deleteOne({ _id: packageId, shopId: loaded.shop._id })
      : { deletedCount: 0 };

    if (result.deletedCount === 0) {
      return jsonError("Package not found", 404);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Package delete error:", error);

    return jsonError("Failed to delete the package", 500);
  }
}
