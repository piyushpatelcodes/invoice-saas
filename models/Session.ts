import { Schema } from "mongoose";

const SessionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },

    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },

    revokedAt: {
      type: Date,
      default: null,
    },

    ipHash: {
      type: String,
      default: null,
    },

    userAgent: {
      type: String,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

SessionSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);
