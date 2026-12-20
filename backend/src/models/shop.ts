import mongoose, { Document, Schema } from "mongoose";

import { registerModel } from "@/models/registerModel";

import { HOME_SLOTS, type HomeVisit } from "@/types/homeVisit";
import {
  BUSINESS_TYPES,
  BusinessType,
  SHOP_STATUSES,
  ShopStatus,
} from "@/types/shop";

export { BUSINESS_TYPES, SHOP_STATUSES };
export type { BusinessType, ShopStatus };

export interface IShop extends Document {
  name: string;
  slug: string;
  description?: string;

  phoneNumber: string;
  email?: string;

  ownerId: mongoose.Types.ObjectId;

  // Application details. Optional in the schema because shops created
  // before onboarding existed don't have them; submitting requires them.
  businessType?: BusinessType;
  ownerName?: string;
  registrationNumber?: string;
  licenceNumber?: string;
  accreditation?: string;
  homeCollection: boolean;
  // Fee, days, times and area for home collection. Missing on centres
  // that haven't set them: see DEFAULT_HOME_VISIT.
  homeVisit?: HomeVisit;

  status: ShopStatus;
  reviewNote?: string;
  submittedAt?: Date;
  reviewedAt?: Date;
  reviewedBy?: mongoose.Types.ObjectId;

  address: {
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
    latitude?: number;
    longitude?: number;
  };

  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const ShopSchema = new Schema<IShop>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
      lowercase: true,
    },

    description: {
      type: String,
      trim: true,
    },

    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true, },

    businessType: {
      type: String,
      enum: BUSINESS_TYPES,
    },

    ownerName: {
      type: String,
      trim: true,
    },

    registrationNumber: {
      type: String,
      trim: true,
    },

    licenceNumber: {
      type: String,
      trim: true,
    },

    accreditation: {
      type: String,
      trim: true,
    },

    homeCollection: {
      type: Boolean,
      default: false,
    },

    homeVisit: {
      type: new Schema<HomeVisit>(
        {
          fee: { type: Number, min: 0, default: 0 },
          freeAbove: { type: Number, min: 0, default: 0 },
          days: [{ type: Number, min: 0, max: 6 }],
          slots: [{ type: String, enum: HOME_SLOTS }],
          perSlot: { type: Number, min: 1, default: 1 },
          pincodes: [{ type: String, match: /^\d{6}$/ }],
        },
        { _id: false }
      ),
      default: undefined,
    },

    // Only "approved" shops are shown to customers.
    status: {
      type: String,
      enum: SHOP_STATUSES,
      default: "draft",
      index: true,
    },

    reviewNote: {
      type: String,
      trim: true,
    },

    submittedAt: Date,

    reviewedAt: Date,

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    address: {
      addressLine: {
        type: String,
        required: true,
      },

      city: {
        type: String,
        required: true,
      },

      state: {
        type: String,
        required: true,
      },

      pincode: {
        type: String,
        required: true,
      },

      latitude: Number,
      longitude: Number,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Shop = registerModel<IShop>("Shop", ShopSchema);

export default Shop;