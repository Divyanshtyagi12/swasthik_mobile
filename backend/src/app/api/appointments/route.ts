import mongoose from "mongoose";
import { after, NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb/connection";
import { sendBookingReceived } from "@/lib/email/bookingEmails";
import { LIVE_PACKAGE_FILTER, pricePackage } from "@/lib/packages/packageRules";
import {
  firstIssue,
  homeAddressSchema,
  PUBLIC_SHOP_FILTER,
} from "@/lib/shops/shopRules";
import {
  homeVisitFee,
  homeVisitOrDefault,
  servedPincodes,
  weekdayOf,
} from "@/types/homeVisit";

import { adminAuth } from "@/lib/firebase/admin";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

import User from "@/models/user";
import Shop from "@/models/shop";
import Service from "@/models/service";
import ShopService from "@/models/shopservice";
import Appointment, { type AppointmentStatus } from "@/models/Appointment";
import Package from "@/models/package";

// Send serviceId to book one test, or packageId to book a package.
interface AppointmentRequest {
  shopId: string;
  serviceId?: string;
  packageId?: string;
  appointmentDate: string;
  startTime: string;
  // "home" sends a collector to homeAddress. Default "centre".
  collectionType?: "centre" | "home";
  homeAddress?: unknown;
}

function addMinutesToTime(
  time: string,
  minutes: number
): string {
  const [hours, mins] = time.split(":").map(Number);

  const date = new Date();

  date.setHours(hours);
  date.setMinutes(mins + minutes);
  date.setSeconds(0);
  date.setMilliseconds(0);

  return date.toTimeString().slice(0, 5);
}

/*
 * What is being booked, priced on the SERVER from the centre's current
 * prices. Returns a message for the customer if it can't be booked.
 */

async function findBookingItem(
  shopId: mongoose.Types.ObjectId,
  appointmentDate: string,
  serviceId?: string,
  packageId?: string
) {
  if (packageId) {
    const pkg = mongoose.isValidObjectId(packageId)
      ? await Package.findOne({ _id: packageId, shopId, ...LIVE_PACKAGE_FILTER }).lean()
      : null;

    if (!pkg) {
      return { error: "This package is no longer on offer" };
    }

    const shopServices = await ShopService.find({ shopId, isAvailable: true })
      .populate({ path: "serviceId", model: Service })
      .lean();

    const priced = pricePackage(pkg, shopServices);

    if (priced.problem) {
      return { error: "This package is no longer on offer" };
    }

    // Booked on or before the offer's last day (both are YYYY-MM-DD).
    if (pkg.validUntil && appointmentDate.slice(0, 10) > pkg.validUntil.toISOString().slice(0, 10)) {
      return {
        error: "This offer ends before that date. Choose an earlier date.",
      };
    }

    return {
      item: {
        packageId: pkg._id,
        serviceName: pkg.name,
        packageTests: priced.tests.map((test) => test.name),
        // The tests' prices added up, so the invoice shows the saving.
        originalPrice: priced.separatePrice,
        discountPercentage: Math.min(
          Math.max(Math.round((priced.saving / priced.separatePrice) * 100), 0),
          100
        ),
        finalPrice: pkg.price,
        durationMinutes: priced.durationMinutes,
        homeCollection: priced.tests.every((test) => test.homeCollection),
      },
    };
  }

  const service = mongoose.isValidObjectId(serviceId)
    ? await Service.findOne({ _id: serviceId, isActive: true })
    : null;

  if (!service) {
    return { error: "Service not found" };
  }

  const shopService = await ShopService.findOne({
    shopId,
    serviceId: service._id,
    isAvailable: true,
  });

  if (!shopService) {
    return { error: "This service is not available at this shop" };
  }

  const originalPrice = shopService.price;

  const discountPercentage = shopService.discountPercentage || 0;

  return {
    item: {
      serviceId: service._id,
      serviceName: service.name,
      originalPrice,
      discountPercentage,
      finalPrice: originalPrice - (originalPrice * discountPercentage) / 100,
      durationMinutes: shopService.durationMinutes,
      homeCollection: shopService.homeCollection !== false,
    },
  };
}

export async function GET() {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required",
        },
        { status: 401 }
      );
    }

    const appointments = await Appointment.find({
      userId: user._id,
    })
      .sort({ appointmentDate: -1, startTime: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      appointments,
    });
  } catch (error) {
    console.error(
      "Fetch appointments error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch appointments",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    /*
     * 1. Get Firebase token
     */

    const authorization =
      request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required",
        },
        { status: 401 }
      );
    }

    const idToken = authorization.split("Bearer ")[1];

    /*
     * 2. Verify Firebase user
     */

    const decodedToken =
      await adminAuth.verifyIdToken(idToken);

    const firebaseUid = decodedToken.uid;

    /*
     * 3. Parse request
     */

    const body =
      (await request.json()) as AppointmentRequest;

    const {
      shopId,
      serviceId,
      packageId,
      appointmentDate,
      startTime,
      collectionType = "centre",
    } = body;

    const atHome = collectionType === "home";

    if (
      !shopId ||
      (!serviceId && !packageId) ||
      !appointmentDate ||
      !startTime
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "shopId, serviceId or packageId, appointmentDate and startTime are required",
        },
        { status: 400 }
      );
    }

    /*
     * 4. Connect MongoDB
     */

    await connectDB();

    /*
     * 5. Find MongoDB user
     */

    const user = await User.findOne({
      firebaseUid,
      isActive: true,
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User account not found",
        },
        { status: 404 }
      );
    }

    /*
     * 6. Find shop
     */

    const shop = await Shop.findOne({
      _id: shopId,
      ...PUBLIC_SHOP_FILTER,
    });

    if (!shop) {
      return NextResponse.json(
        {
          success: false,
          message: "Shop not found",
        },
        { status: 404 }
      );
    }

    /*
     * 7. Find the test or package and price it
     */

    const found = await findBookingItem(
      shop._id,
      appointmentDate,
      serviceId,
      packageId
    );

    if ("error" in found) {
      return NextResponse.json(
        {
          success: false,
          message: found.error,
        },
        { status: 404 }
      );
    }

    const { durationMinutes, homeCollection, ...item } = found.item;

    /*
     * 8. Calculate end time
     */

    const endTime = addMinutesToTime(startTime, durationMinutes);

    /*
     * 9. For home collection: check the centre offers it for this test,
     * day, time and PIN code, and work out the fee.
     */

    const homeVisit = homeVisitOrDefault(shop.homeVisit);

    let homeAddress = undefined;
    let homeCollectionFee = 0;

    if (atHome) {
      const problem = !shop.homeCollection
        ? "This centre doesn't offer home collection"
        : !homeCollection
          ? "This test needs a visit to the centre"
          : !homeVisit.days.includes(weekdayOf(appointmentDate))
            ? "The centre doesn't collect at home on that day"
            : !homeVisit.slots.includes(startTime)
              ? "Choose one of the centre's home collection times"
              : null;

      if (problem) {
        return NextResponse.json(
          { success: false, message: problem },
          { status: 400 }
        );
      }

      const parsed = homeAddressSchema.safeParse(body.homeAddress);

      if (!parsed.success) {
        return NextResponse.json(
          { success: false, message: firstIssue(parsed.error) },
          { status: 400 }
        );
      }

      if (
        !servedPincodes(homeVisit, shop.address.pincode).includes(
          parsed.data.pincode
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message: `This centre doesn't collect in PIN code ${parsed.data.pincode} yet`,
          },
          { status: 400 }
        );
      }

      homeAddress = parsed.data;
      homeCollectionFee = homeVisitFee(homeVisit, item.finalPrice);
    }

    /*
     * 10. Check whether the slot is free. Centre visits take one booking
     * per time; home collection takes as many as the centre has
     * collectors (perSlot). One doesn't use up the other.
     */

    const sameSlot = {
      shopId: shop._id,
      appointmentDate: new Date(appointmentDate),
      startTime,
      status: {
        $in: ["pending", "confirmed"] as AppointmentStatus[],
      },
    };

    const taken = atHome
      ? (await Appointment.countDocuments({
          ...sameSlot,
          collectionType: "home",
        })) >= homeVisit.perSlot
      : Boolean(
          await Appointment.exists({
            ...sameSlot,
            collectionType: { $ne: "home" },
          })
        );

    if (taken) {
      return NextResponse.json(
        {
          success: false,
          message: "This time slot is already booked",
        },
        { status: 409 }
      );
    }

    /*
     * 11. Create appointment
     */

    const appointment =
      await Appointment.create({
        userId: user._id,

        shopId: shop._id,

        // serviceId or packageId, serviceName, packageTests and prices.
        ...item,

        collectionType,

        homeAddress,

        homeCollectionFee,

        // The tests and the collection fee.
        finalPrice:
          Math.round((item.finalPrice + homeCollectionFee) * 100) / 100,

        appointmentDate:
          new Date(appointmentDate),

        startTime,

        endTime,

        shopName: shop.name,

        status: "pending",
      });

    /*
     * 12. Email the customer after responding.
     *
     * Phone login accounts have no email address.
     */

    const customerEmail = user.email;

    if (customerEmail) {
      after(() =>
        sendBookingReceived({
          to: customerEmail,
          customerName: user.name,
          serviceName: item.serviceName,
          shopName: shop.name,
          shopPhoneNumber: shop.phoneNumber,
          shopAddress: shop.address,
          homeAddress,
          appointmentDate: appointment.appointmentDate,
          startTime,
          finalPrice: appointment.finalPrice,
        })
      );
    }

    /*
     * 13. Return appointment
     */

    return NextResponse.json(
      {
        success: true,
        message: "Appointment created successfully",
        appointment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Create appointment error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create appointment",
        error:
          error instanceof Error
            ? error.message
            : String(error),
      },
      { status: 500 }
    );
  }
}