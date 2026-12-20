import { NextResponse } from "next/server";

import { jsonError } from "@/lib/api/jsonError";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { connectDB } from "@/lib/mongodb/connection";
import { getOwnerShop } from "@/lib/shops/getOwnerShop";
import { firstIssue, homeVisitSchema } from "@/lib/shops/shopRules";

import Shop from "@/models/shop";

/*
 * PATCH { enabled, fee, freeAbove, days, slots, perSlot, pincodes }:
 * turn home collection on or off and set when and where it's offered.
 * Allowed at any status except suspended, so a live centre can match
 * the staff it has. Bookings already made are kept.
 */

export async function PATCH(request: Request) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return jsonError("Authentication required", 401);
    }

    const shop = await getOwnerShop(user._id).select("_id status").lean();

    if (!shop) {
      return jsonError("You haven't started an application", 404);
    }

    if (shop.status === "suspended") {
      return jsonError("Your shop is suspended", 403);
    }

    const parsed = homeVisitSchema.safeParse(
      await request.json().catch(() => null)
    );

    if (!parsed.success) {
      return jsonError(firstIssue(parsed.error), 400);
    }

    const { enabled, ...homeVisit } = parsed.data;

    if (homeVisit.freeAbove > 0 && homeVisit.fee === 0) {
      homeVisit.freeAbove = 0;
    }

    const updated = await Shop.findByIdAndUpdate(
      shop._id,
      { $set: { homeCollection: enabled, homeVisit } },
      { returnDocument: "after", runValidators: true }
    ).lean();

    return NextResponse.json({ success: true, shop: updated });
  } catch (error) {
    console.error("Home collection update error:", error);

    return jsonError("Failed to save home collection settings", 500);
  }
}
