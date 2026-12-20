import mongoose, { Document, Schema } from "mongoose";

import { registerModel } from "@/models/registerModel";

/*
 * A package (bundle) a centre sells: several of its own tests, done in
 * one visit, for one price. See lib/packages/packageRules.ts for the
 * rules on what customers are shown.
 */

export interface IPackage extends Document {
  shopId: mongoose.Types.ObjectId;

  name: string;
  description?: string;

  // Tests from the master catalogue. Each must be on the centre's own
  // list (ShopService) for the package to be shown.
  serviceIds: mongoose.Types.ObjectId[];

  price: number;

  // Last day of the offer (stored as midnight UTC of that date). The
  // package hides itself after this day ends in India.
  validUntil?: Date;

  // Turned on and off by the owner.
  isActive: boolean;

  // Set by an admin for misleading names or claims. Owners can't undo it.
  hiddenByAdmin: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const PackageSchema = new Schema<IPackage>(
  {
    shopId: {
      type: Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    serviceIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Service" }],
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    validUntil: Date,

    isActive: {
      type: Boolean,
      default: true,
    },

    hiddenByAdmin: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Package = registerModel<IPackage>("Package", PackageSchema);

export default Package;
