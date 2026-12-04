import { ROLES } from "@/lib/auth/roles";
import { Schema, models, model } from "mongoose";

const UserSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    // shopId: {
    //   type: Schema.Types.ObjectId,
    //   ref: "Shop",
    //   required: false,
    //   index: true,
    //   default: null,
    // },

    // role: {
    //   type: String,
    //   enum: [ROLES.SUPERADMIN, ROLES.ADMIN, ROLES.STAFF, ROLES.GUEST],
    //   required: true,
    //   default: ROLES.GUEST,
    // },

     joinedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
    
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);


// UserSchema.index(
//   { role: 1 },
//   {
//     unique: true,
//     partialFilterExpression: {
//       role: ROLES.SUPERADMIN,
//     },
//   }
// );

// UserSchema.index(
//   { shopId: 1, role: 1 },
//   {
//     unique: true,
//     partialFilterExpression: {
//       role: ROLES.ADMIN,
//     },
//   }
// );

export const User = models.User || model("User", UserSchema);
