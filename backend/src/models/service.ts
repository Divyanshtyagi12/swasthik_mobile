import { Document, Schema } from "mongoose";

import { registerModel } from "@/models/registerModel";

import { CONCERNS, Concern } from "@/types/concerns";

export interface IService extends Document {
  name: string;
  slug: string;
  description?: string;

  category: string;

  // What customers browse by on the home screen. See types/concerns.ts.
  concerns: Concern[];

  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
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
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      index: true,
    },

    concerns: {
      type: [{ type: String, enum: CONCERNS }],
      default: [],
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

const Service = registerModel<IService>("Service", ServiceSchema);

export default Service;