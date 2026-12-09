
import { Types } from "mongoose";
import { DailyOrderAnalytics } from "@/models/DailyOrderAnalytics";

export async function getAnalyticsSummary(
  shopId: Types.ObjectId,
  from: string,
  to: string
) {
  const [result] = await DailyOrderAnalytics.aggregate([
    {
      $match: {
        shopId,
        date: {
          $gte: from,
          $lte: to,
        },
      },
    },
    {
      $group: {
        _id: null,

        totalSales: {
          $sum: "$totalSales",
        },

        totalOrders: {
          $sum: "$totalOrders",
        },

        totalItemsSold: {
          $sum: "$totalItemsSold",
        },

        totalDiscount: {
          $sum: "$totalDiscount",
        },

        totalTax: {
          $sum: "$totalTax",
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalSales: 1,
        totalOrders: 1,
        totalItemsSold: 1,
        totalDiscount: 1,
        totalTax: 1,
      },
    },
  ]);

  return (
    result ?? {
      totalSales: 0,
      totalOrders: 0,
      totalItemsSold: 0,
      totalDiscount: 0,
      totalTax: 0,
    }
  );
}
