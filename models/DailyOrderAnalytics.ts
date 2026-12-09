
import { Schema, models, model, Types } from "mongoose";

export interface IProductAnalytics {
  productId: Types.ObjectId;
  productName: string;
  quantitySold: number;
  revenue: number;
}

export interface IDailyOrderAnalytics {
  shopId: Types.ObjectId;
  date: string;

  totalSales: number;
  totalOrders: number;
  totalItemsSold: number;

  totalDiscount: number;
  totalTax: number;

  paymentBreakdown: {
    method: string;
    amount: number;
    count: number;
  }[];

  productBreakdown: IProductAnalytics[];

  updatedAt: Date;
}

const DailyOrderAnalyticsSchema =
  new Schema<IDailyOrderAnalytics>(
    {
      shopId: {
        type: Schema.Types.ObjectId,
        ref: "Shop",
        required: true,
      },

      // Business date: YYYY-MM-DD
      date: {
        type: String,
        required: true,
      },

      totalSales: {
        type: Number,
        default: 0,
      },

      totalOrders: {
        type: Number,
        default: 0,
      },

      totalItemsSold: {
        type: Number,
        default: 0,
      },

      totalDiscount: {
        type: Number,
        default: 0,
      },

      totalTax: {
        type: Number,
        default: 0,
      },

      paymentBreakdown: [
        {
          _id: false,
          method: {
            type: String,
            required: true,
          },
          amount: {
            type: Number,
            default: 0,
          },
          count: {
            type: Number,
            default: 0,
          },
        },
      ],

      productBreakdown: [
        {
          _id: false,
          productId: {
            type: Schema.Types.ObjectId,
            ref: "Product",
            required: true,
          },
          productName: {
            type: String,
            required: true,
          },
          quantitySold: {
            type: Number,
            default: 0,
          },
          revenue: {
            type: Number,
            default: 0,
          },
        },
      ],
    },
    {
      timestamps: true,
    }
  );

DailyOrderAnalyticsSchema.index(
  { shopId: 1, date: 1 },
  { unique: true }
);

DailyOrderAnalyticsSchema.index({
  shopId: 1,
  date: -1,
});

export const DailyOrderAnalytics =
  models.DailyOrderAnalytics ||
  model<IDailyOrderAnalytics>(
    "DailyOrderAnalytics",
    DailyOrderAnalyticsSchema
  );
