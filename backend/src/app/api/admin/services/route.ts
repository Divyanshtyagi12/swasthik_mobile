import { NextResponse } from "next/server";

import { jsonError } from "@/lib/api/jsonError";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { connectDB } from "@/lib/mongodb/connection";

import Service from "@/models/service";

/*
 * GET: the whole test catalogue, for tagging tests with health concerns.
 */

export async function GET() {
  try {
    await connectDB();

    const admin = await requireAdmin();

    if ("error" in admin) {
      return admin.error;
    }

    const services = await Service.find({})
      .select("name slug description category concerns isActive")
      .sort({ category: 1, name: 1 })
      .lean();

    return NextResponse.json({ success: true, services });
  } catch (error) {
    console.error("Admin catalogue error:", error);

    return jsonError("Failed to load the test catalogue", 500);
  }
}
