import { Schema, models, model } from "mongoose";
import { ROLES, APPROVAL_STATUS } from "@/lib/auth/roles";

const MembershipSchema = new Schema(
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

    role: {
      type: String,
      enum: [
        ROLES.SUPERADMIN,
        ROLES.ADMIN,
        ROLES.STAFF,
        ROLES.GUEST,
      ],
      required: true,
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
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    // approvedBy: {
    //   type: Schema.Types.ObjectId,
    //   ref: "User",
    //   default: null,
    // },
  },
  {
    timestamps: true,
  }
);

MembershipSchema.index(
  { userId: 1, shopId: 1 },
  { unique: true }
);

MembershipSchema.index(
  { shopId: 1, role: 1 },
  {
    unique: true,
    partialFilterExpression: {
      role: ROLES.ADMIN,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true,
    },
  }
);

MembershipSchema.index(
  { role: 1 },
  {
    unique: true,
    partialFilterExpression: {
      role: ROLES.SUPERADMIN,
    },
  }
);

export const Membership =
  models.Membership ||
  model("Membership", MembershipSchema);
