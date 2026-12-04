import { ROLES, APPROVAL_STATUS } from "@/lib/auth/roles";
import mongoose, { Schema, models, model } from "mongoose";

const AddressSchema = new Schema(
  {
    addressLine1: {
      type: String,
      trim: true,
    },
    addressLine2: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    postalCode: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const MemberSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    role: {
      type: String,
      enum: [ROLES.SUPERADMIN, ROLES.ADMIN, ROLES.STAFF, ROLES.GUEST],
      required: true,
      default: ROLES.GUEST,
    },

    permissions: {
      type: [String],
      default: [],
    },

    approvalStatus: {
      type: String,
      enum: Object.values(APPROVAL_STATUS),
      default: APPROVAL_STATUS.PENDING,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const ShopSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    address: {
      type: AddressSchema,
    },

    currency: {
      type: String,
      required: true,
      default: "INR",
      trim: true,
    },

    timezone: {
      type: String,
      required: true,
      default: "Asia/Kolkata",
      trim: true,
    },

    // members: {
    //   type: [MemberSchema],
    //   default: [],
    // },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Shop = models.Shop || model("Shop", ShopSchema);
