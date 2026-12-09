
import mongoose, { Types, ClientSession, PipelineStage } from "mongoose";

import { Order } from "@/models/Orders";
import { DailyOrderAnalytics } from "@/models/DailyOrderAnalytics";

import { getBusinessDayRange } from "./business-date";

import {
  PAYMENT_STATUSES,
  ORDER_STATUSES,
} from "@/constants";

interface RebuildDailyAnalyticsParams {
  shopId: Types.ObjectId;
  date: string;
  timezone: string;
  session?: ClientSession;
}

export async function rebuildDailyAnalytics({
  shopId,
  date,
  timezone,
  session,
}: RebuildDailyAnalyticsParams) {
  const { start, end } = getBusinessDayRange(
    date,
    timezone
  );

  const pipeline : PipelineStage[] = [
    {
      $match: {
        shopId,
        createdAt: {
          $gte: start,
          $lt: end,
        },
        paymentStatus: PAYMENT_STATUSES.PAID,
        status: {
          $ne: ORDER_STATUSES.CANCELLED,
        },
      },
    },

    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,

              totalSales: {
                $sum: "$total",
              },

              totalOrders: {
                $sum: 1,
              },

              totalItemsSold: {
                $sum: {
                  $sum: "$items.quantity",
                },
              },

              totalDiscount: {
                $sum: "$discount",
              },

              totalTax: {
                $sum: "$tax",
              },
            },
          },
        ],

        payments: [
          {
            $group: {
              _id: "$paymentMethod",

              amount: {
                $sum: "$total",
              },

              count: {
                $sum: 1,
              },
            },
          },
        ],

        products: [
          {
            $unwind: "$items",
          },

          {
            $group: {
              _id: {
                productId: "$items.productId",
                productName: "$items.productName",
              },

              quantitySold: {
                $sum: "$items.quantity",
              },

              revenue: {
                $sum: "$items.total",
              },
            },
          },

          {
            $sort: {
              quantitySold: -1,
            },
          },
        ],
      },
    },
  ];

  const [result] = await Order.aggregate(pipeline)
    .session(session ?? null);

  const summary = result?.summary?.[0];

  if (!summary) {
    await DailyOrderAnalytics.deleteOne(
      {
        shopId,
        date,
      },
      session ? { session } : {}
    );

    return null;
  }

  const paymentBreakdown = result.payments.map(
    (payment: {
      _id: string;
      amount: number;
      count: number;
    }) => ({
      method: payment._id,
      amount: payment.amount,
      count: payment.count,
    })
  );

  const productBreakdown = result.products.map(
    (product: {
      _id: {
        productId: Types.ObjectId;
        productName: string;
      };
      quantitySold: number;
      revenue: number;
    }) => ({
      productId: product._id.productId,
      productName: product._id.productName,
      quantitySold: product.quantitySold,
      revenue: product.revenue,
    })
  );

  const update = {
    totalSales: summary.totalSales,
    totalOrders: summary.totalOrders,
    totalItemsSold: summary.totalItemsSold,
    totalDiscount: summary.totalDiscount,
    totalTax: summary.totalTax,
    paymentBreakdown,
    productBreakdown,
  };

  return DailyOrderAnalytics.findOneAndUpdate(
    {
      shopId,
      date,
    },
    {
      $set: update,
      $setOnInsert: {
        shopId,
        date,
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      session,
    }
  );
}
