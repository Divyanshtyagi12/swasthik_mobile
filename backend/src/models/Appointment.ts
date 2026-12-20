import mongoose, { Document, Schema } from "mongoose";

import { registerModel } from "@/models/registerModel";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export interface IAppointment extends Document {
  userId: mongoose.Types.ObjectId;
  shopId: mongoose.Types.ObjectId;
  // A booking is for one test (serviceId) or one package (packageId).
  serviceId?: mongoose.Types.ObjectId;
  packageId?: mongoose.Types.ObjectId;
  appointmentDate: Date;
  startTime: string;
  endTime: string;

  // The test's name, or the package's name.
  serviceName: string;
  shopName: string;
  // For a package: the names of the tests in it, as booked.
  packageTests?: string[];

  // "home": a collector visits homeAddress. Older bookings have no value
  // and were all at the centre.
  collectionType?: "centre" | "home";
  homeAddress?: {
    addressLine: string;
    landmark?: string;
    pincode: string;
    phoneNumber: string;
  };
  // Included in finalPrice.
  homeCollectionFee?: number;

  originalPrice: number;
  discountPercentage: number;
  finalPrice: number;

  status: AppointmentStatus;

  confirmedAt?: Date;
  completedAt?: Date;
  cancelledAt?: Date;
  cancelledBy?: "customer" | "shop";
  cancellationReason?: string;

  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    shopId: {
      type: Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
      index: true,
    },

    serviceId: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: function (this: IAppointment) {
        return !this.packageId;
      },
      index: true,
    },

    packageId: {
      type: Schema.Types.ObjectId,
      ref: "Package",
      index: true,
    },

    appointmentDate: {
      type: Date,
      required: true,
      index: true,
    },

    startTime: {
      type: String,
      required: true,
    },

    endTime: {
      type: String,
      required: true,
    },

    /*
     * Snapshot fields.
     *
     * These preserve what the customer booked even if
     * the shop later changes the service name or price.
     */

    serviceName: {
      type: String,
      required: true,
    },

    shopName: {
      type: String,
      required: true,
    },

    packageTests: {
      type: [String],
      default: undefined,
    },

    collectionType: {
      type: String,
      enum: ["centre", "home"],
      default: "centre",
    },

    homeAddress: {
      type: new Schema(
        {
          addressLine: { type: String, required: true, trim: true },
          landmark: { type: String, trim: true },
          pincode: { type: String, required: true, match: /^\d{6}$/ },
          phoneNumber: { type: String, required: true, trim: true },
        },
        { _id: false }
      ),
      required: function (this: IAppointment) {
        return this.collectionType === "home";
      },
    },

    homeCollectionFee: {
      type: Number,
      min: 0,
      default: 0,
    },

    originalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    discountPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 0,
    },

    finalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "completed",
        "cancelled",
      ],
      default: "pending",
      index: true,
    },

    confirmedAt: Date,

    completedAt: Date,

    cancelledAt: Date,

    cancelledBy: {
      type: String,
      enum: ["customer", "shop"],
    },

    // Shown to the customer when the centre cancels.
    cancellationReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Appointment = registerModel<IAppointment>("Appointment", AppointmentSchema);

export default Appointment;