import mongoose from "mongoose";
import { NextResponse } from "next/server";

import { jsonError } from "@/lib/api/jsonError";
import { connectDB } from "@/lib/mongodb/connection";

import Appointment, { type AppointmentStatus } from "@/models/Appointment";
import Shop from "@/models/shop";
import { homeVisitOrDefault } from "@/types/homeVisit";

interface RouteParams {
  params: Promise<{
    shopId: string;
  }>;
}

/*
 * GET ?date=YYYY-MM-DD[&type=home]: the start times already taken at a
 * shop that day, so customers aren't offered them. With type=home, the
 * home collection times where every collector is booked. Uses the same rule as booking does in
 * POST /api/appointments, and says nothing about who booked.
 */

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { shopId } = await params;

    const date = new URL(request.url).searchParams.get("date") || "";

    const day = new Date(`${date}T00:00:00Z`);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(day.getTime())) {
      return jsonError("Choose a date", 400);
    }

    if (!mongoose.isValidObjectId(shopId)) {
      return jsonError("Shop not found", 404);
    }

    await connectDB();

    const sameDay = {
      shopId: new mongoose.Types.ObjectId(shopId),
      appointmentDate: day,
      status: { $in: ["pending", "confirmed"] as AppointmentStatus[] },
    };

    if (new URL(request.url).searchParams.get("type") !== "home") {
      const bookedTimes = await Appointment.distinct("startTime", {
        ...sameDay,
        collectionType: { $ne: "home" },
      });

      return NextResponse.json({ success: true, bookedTimes });
    }

    const shop = await Shop.findById(shopId).select("homeVisit").lean();

    const { perSlot } = homeVisitOrDefault(shop?.homeVisit);

    const counts = await Appointment.aggregate<{ _id: string; count: number }>([
      { $match: { ...sameDay, collectionType: "home" } },
      { $group: { _id: "$startTime", count: { $sum: 1 } } },
    ]);

    const bookedTimes = counts
      .filter((slot) => slot.count >= perSlot)
      .map((slot) => slot._id);

    return NextResponse.json({ success: true, bookedTimes });
  } catch (error) {
    console.error("Booked times error:", error);

    return jsonError("Failed to load time slots", 500);
  }
}
