import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";

import { jsonError } from "@/lib/api/jsonError";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { connectDB } from "@/lib/mongodb/connection";
import { firstIssue } from "@/lib/shops/shopRules";

import Service from "@/models/service";
import { CONCERNS } from "@/types/concerns";

interface RouteParams {
  params: Promise<{
    serviceId: string;
  }>;
}

const concernsSchema = z.object({
  concerns: z
    .array(z.enum(CONCERNS, { error: "Unknown health concern" }))
    .max(CONCERNS.length)
    // Kept in the list's order, without repeats.
    .transform((picked) => CONCERNS.filter((concern) => picked.includes(concern))),
});

/*
 * PATCH { concerns }: the health concerns a test is listed under.
 */

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { serviceId } = await params;

    await connectDB();

    const admin = await requireAdmin();

    if ("error" in admin) {
      return admin.error;
    }

    if (!mongoose.isValidObjectId(serviceId)) {
      return jsonError("Test not found", 404);
    }

    const parsed = concernsSchema.safeParse(
      await request.json().catch(() => null)
    );

    if (!parsed.success) {
      return jsonError(firstIssue(parsed.error), 400);
    }

    const service = await Service.findByIdAndUpdate(
      serviceId,
      { $set: { concerns: parsed.data.concerns } },
      { returnDocument: "after", runValidators: true }
    )
      .select("name slug description category concerns isActive")
      .lean();

    if (!service) {
      return jsonError("Test not found", 404);
    }

    return NextResponse.json({ success: true, service });
  } catch (error) {
    console.error("Admin test update error:", error);

    return jsonError("Failed to update the test", 500);
  }
}
