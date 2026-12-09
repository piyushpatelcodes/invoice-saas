
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { requireAuth } from "@/lib/auth/require-auth";
import { connectDB } from "@/lib/db";

import { Shop } from "@/models/Shop";
import { DailyOrderAnalytics } from "@/models/DailyOrderAnalytics";

import {
  DailyAnalyticsQuerySchema,
} from "@/lib/validators/analytics-validate";

import {
  addCalendarDays,
} from "@/lib/analytics/business-date";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const  { membership } = await requireAuth();

    // Assumption: authenticated user has a shopId.
    // If your app resolves shops through membership,
    // replace this with your authorized membership lookup.
    const shopId = new Types.ObjectId(
      String(membership.shopId)
    );

    const shop = await Shop.findById(shopId)
      .select("timezone currency")
      .lean();

    if (!shop) {
      return NextResponse.json(
        {
          success: false,
          message: "Shop not found.",
        },
        { status: 404 }
      );
    }

    const parsed = DailyAnalyticsQuerySchema.safeParse({
      from: request.nextUrl.searchParams.get("from"),
      to: request.nextUrl.searchParams.get("to"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid date range.",
          errors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { from, to } = parsed.data;

    const analytics = await DailyOrderAnalytics.find({
      shopId,
      date: {
        $gte: from,
        $lte: to,
      },
    })
      .select(
        "-__v -createdAt"
      )
      .sort({ date: 1 })
      .lean();

    // Fill missing dates with zero values.
    const analyticsMap = new Map(
      analytics.map((item) => [item.date, item])
    );

    const days = [];

    let currentDate = from;

    while (currentDate <= to) {
      const existing = analyticsMap.get(currentDate);

      days.push(
        existing ?? {
        //   shopId,
          date: currentDate,
          totalSales: 0,
          totalOrders: 0,
          totalItemsSold: 0,
          totalDiscount: 0,
          totalTax: 0,
          paymentBreakdown: [],
          productBreakdown: [],
        }
      );

      currentDate = addCalendarDays(currentDate, 1);
    }

    const totals = days.reduce(
      (acc, day) => ({
        totalSales: acc.totalSales + day.totalSales,
        totalOrders: acc.totalOrders + day.totalOrders,
        totalItemsSold:
          acc.totalItemsSold + day.totalItemsSold,
        totalDiscount:
          acc.totalDiscount + day.totalDiscount,
        totalTax: acc.totalTax + day.totalTax,
      }),
      {
        totalSales: 0,
        totalOrders: 0,
        totalItemsSold: 0,
        totalDiscount: 0,
        totalTax: 0,
      }
    );

    return NextResponse.json({
      success: true,
      data: {
        shopId,
        currency: shop.currency,
        timezone: shop.timezone,
        from,
        to,
        totals,
        days,
      },
    });
  } catch (error) {
    console.error("[DAILY_ANALYTICS_GET]", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch daily analytics.",
      },
      { status: 500 }
    );
  }
}
