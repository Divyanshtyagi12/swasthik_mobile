import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";

import { jsonError } from "@/lib/api/jsonError";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { connectDB } from "@/lib/mongodb/connection";
import { firstIssue } from "@/lib/shops/shopRules";

import Package from "@/models/package";

interface RouteParams {
  params: Promise<{
    packageId: string;
  }>;
}

const hideSchema = z.object({
  hiddenByAdmin: z.boolean({ error: "hiddenByAdmin must be true or false" }),
});

/*
 * PATCH { hiddenByAdmin }: hide a package with a misleading name or
 * claim, or show it again. The owner can't undo this.
 */

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { packageId } = await params;

    await connectDB();

    const admin = await requireAdmin();

    if ("error" in admin) {
      return admin.error;
    }

    if (!mongoose.isValidObjectId(packageId)) {
      return jsonError("Package not found", 404);
    }

    const parsed = hideSchema.safeParse(await request.json().catch(() => null));

    if (!parsed.success) {
      return jsonError(firstIssue(parsed.error), 400);
    }

    const pkg = await Package.findByIdAndUpdate(
      packageId,
      { $set: { hiddenByAdmin: parsed.data.hiddenByAdmin } },
      { returnDocument: "after" }
    ).lean();

    if (!pkg) {
      return jsonError("Package not found", 404);
    }

    return NextResponse.json({
      success: true,
      hiddenByAdmin: pkg.hiddenByAdmin,
    });
  } catch (error) {
    console.error("Admin package update error:", error);

    return jsonError("Failed to update the package", 500);
  }
}
