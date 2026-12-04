import { MEASUREMENT_UNITS } from "@/constants";
import { Schema, models, model } from "mongoose";

const InventoryItemSchema = new Schema(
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

    unit: {
      type: String,
      enum: Object.values(MEASUREMENT_UNITS),
      required: true,
    },

    currentStock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    minimumStock: {
      type: Number,
      default: 0,
      min: 0,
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

InventoryItemSchema.index(
  { shopId: 1, name: 1 },
  { unique: true }
);

export const InventoryItem =
  models.InventoryItem ||
  model("InventoryItem", InventoryItemSchema);
