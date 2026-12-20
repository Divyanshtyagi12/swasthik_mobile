import mongoose from "mongoose";
import { NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb/connection";
import { LIVE_PACKAGE_FILTER, publicPackages } from "@/lib/packages/packageRules";
import { PUBLIC_SHOP_FIELDS, PUBLIC_SHOP_FILTER } from "@/lib/shops/shopRules";

import Package from "@/models/package";
import Shop from "@/models/shop";
import Service from "@/models/service";
import ShopService from "@/models/shopservice";

interface RouteParams {
  params: Promise<{
    shopId: string;
  }>;
}

/*
 * GET: one approved shop, for its profile page, with the tests and
 * packages it offers.
 * shopId may be the shop's id or its slug, so links can be readable.
 */

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { shopId } = await params;

    await connectDB();

    const shop = await Shop.findOne({
      ...PUBLIC_SHOP_FILTER,
      ...(mongoose.isValidObjectId(shopId)
        ? { _id: shopId }
        : { slug: shopId.toLowerCase() }),
    })
      .select(PUBLIC_SHOP_FIELDS)
      .lean();

    if (!shop) {
      return NextResponse.json(
        {
          success: false,
          message: "Centre not found",
        },
        { status: 404 }
      );
    }

    const services = await ShopService.find({
      shopId: shop._id,
      isAvailable: true,
    })
      .populate({
        path: "serviceId",
        model: Service,
      })
      .lean();

    const packages = await Package.find({
      shopId: shop._id,
      ...LIVE_PACKAGE_FILTER,
    }).lean();

    return NextResponse.json({
      success: true,
      shop: {
        ...shop,
        // A test removed from the catalogue comes back without its details.
        services: services.filter((service) => service.serviceId),
        packages: publicPackages(packages, services),
      },
    });
  } catch (error) {
    console.error("Shop profile API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch centre",
      },
      { status: 500 }
    );
  }
}
