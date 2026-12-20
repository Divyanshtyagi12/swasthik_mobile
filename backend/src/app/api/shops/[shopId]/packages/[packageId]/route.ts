import mongoose from "mongoose";
import { NextResponse } from "next/server";

import { jsonError } from "@/lib/api/jsonError";
import { connectDB } from "@/lib/mongodb/connection";
import { LIVE_PACKAGE_FILTER, toPublicPackage } from "@/lib/packages/packageRules";
import { PUBLIC_SHOP_FIELDS, PUBLIC_SHOP_FILTER } from "@/lib/shops/shopRules";

import Package from "@/models/package";
import Service from "@/models/service";
import Shop from "@/models/shop";
import ShopService from "@/models/shopservice";

interface RouteParams {
  params: Promise<{
    shopId: string;
    packageId: string;
  }>;
}

/*
 * GET: one package at one approved centre, for booking it.
 */

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { shopId, packageId } = await params;

    if (!mongoose.isValidObjectId(shopId) || !mongoose.isValidObjectId(packageId)) {
      return jsonError("Package not found", 404);
    }

    await connectDB();

    const shop = await Shop.findOne({ _id: shopId, ...PUBLIC_SHOP_FILTER })
      .select(PUBLIC_SHOP_FIELDS)
      .lean();

    const pkg = shop
      ? await Package.findOne({
          _id: packageId,
          shopId: shop._id,
          ...LIVE_PACKAGE_FILTER,
        }).lean()
      : null;

    if (!shop || !pkg) {
      return jsonError("Package not found", 404);
    }

    const shopServices = await ShopService.find({
      shopId: shop._id,
      isAvailable: true,
    })
      .populate({ path: "serviceId", model: Service })
      .lean();

    const offer = toPublicPackage(pkg, shopServices);

    if (!offer) {
      return jsonError("This package is no longer on offer", 404);
    }

    return NextResponse.json({
      success: true,
      data: { ...offer, shopId: shop },
    });
  } catch (error) {
    console.error("Package details error:", error);

    return jsonError("Failed to load the package", 500);
  }
}
