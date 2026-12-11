import { Schema, models, model, Types } from "mongoose";
import {
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  ORDER_STATUSES,
} from "@/constants/index";

export interface IOrderItem {
  productId: Types.ObjectId;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface IOrder {
  shopId: Types.ObjectId;
  items: IOrderItem[];
  orderNumber:number;
  customer:typeof CustomerSchema;
  subtotal: number;
  discountType: "percent" | "fixed";
  discountValue: number;
  taxType: "percent" | "fixed";
  taxValue: number;
  total: number;
  discountPercent?: number;
  taxPercent?: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  notes: string;
  orderedAt: Date;
  createdBy: Types.ObjectId;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    productName: {
      type: String,
      required: true,
      trim: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const CustomerSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    shopId: {
      type: Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
      index: true,
    },

    orderNumber: {
      type: Number,
      required: true,
    },

    items: {
      type: [OrderItemSchema],
      required: true,
      validate: {
        validator: (items: unknown[]) => items.length > 0,
        message: "Order must contain at least one item",
      },
    },

    customer: {
      type: CustomerSchema,
    },
     notes: {
      type: String,
      trim: true,
      default:undefined
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    discountType: {
  type: String,
  enum: ["percent", "fixed"],
  default: "percent",
},

discountValue: {
  type: Number,
  default: 0,
  min: 0,
},

taxType: {
  type: String,
  enum: ["percent", "fixed"],
  default: "percent",
},

taxValue: {
  type: Number,
  default: 0,
  min: 0,
},

    total: {
      type: Number,
      required: true,
      min: 0,
    },

    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHODS),
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUSES) ,
      default: PAYMENT_STATUSES.PENDING,
      required: true,
    },

    status: {
      type: String,
      enum: Object.values(ORDER_STATUSES),
      default: ORDER_STATUSES.PENDING,
      required: true,
    },

    orderedAt: {
      type: Date,
      default: Date.now,
      required: true,
      index: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

OrderSchema.index({ shopId: 1, orderNumber: 1 }, { unique: true });
OrderSchema.index({ shopId: 1, orderedAt: -1 });

export const Order = models.Order || model<IOrder>("Order", OrderSchema);
