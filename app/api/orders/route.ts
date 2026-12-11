import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { PERMISSIONS } from "@/lib/auth/permissions";
import { requireAuth } from "@/lib/auth/require-auth";
import { createOrderSchema } from "@/lib/validators/orderValidate";
import { Order } from "@/models/Orders";
import { Product } from "@/models/Products";
import { Counter } from "@/models/Counter";
import { connectDB } from "@/lib/db";
import { getBusinessDate } from "@/lib/analytics/business-date";
import { Shop } from "@/models/Shop";
import { rebuildDailyAnalytics } from "@/lib/analytics/rebuild-daily-analytics";

const jsonError = (
  message: string,
  status: number,
  extra: Record<string, unknown> = {},
) =>
  NextResponse.json(
    { success: false, message, ...extra },
    { status },
  );

export async function GET(request: Request) {
  try {
    const { user, membership } = await requireAuth();

    if (!user?._id) {
      return jsonError("Authentication required.", 401);
    }

    if (
      !membership ||
      !membership.permissions.includes(PERMISSIONS.ORDERS_READ)
    ) {
      return jsonError("You do not have permission to read orders.", 403);
    }

    const shopId = membership.shopId;

    if (!shopId || !mongoose.isValidObjectId(shopId)) {
      return jsonError("Invalid shop membership.", 403);
    }

    await connectDB();

   const searchParams = new URL(request.url).searchParams;

const page = Math.max(1, Number(searchParams.get("page")) || 1);
const limit = Math.max(1, Number(searchParams.get("limit")) || 10);

const search = searchParams.get("search");
const status = searchParams.get("status");
const dateFrom = searchParams.get("dateFrom");
const dateTo = searchParams.get("dateTo");

const query: Record<string, any> = {
  shopId: shopId,
};

// Search
if (search) {
  query.$or = [
    {
      orderNumber: Number(search.replace(/\D/g, "")),
    },
    {
      "customer.name": {
        $regex: search,
        $options: "i",
      },
    },
  ];
}

// Payment status
if (status && status !== "all status") {
  query.paymentStatus = status;
}

// Date range
if (dateFrom || dateTo) {
  query.orderedAt = {};

  if (dateFrom) {
    query.orderedAt.$gte = new Date(`${dateFrom}T00:00:00.000Z`);
  }

  if (dateTo) {
    const end = new Date(`${dateTo}T00:00:00.000Z`);
    end.setUTCDate(end.getUTCDate() + 1);

    query.orderedAt.$lt = end;
  }
}

// price range
const minPrice = searchParams.get("minPrice");
const maxPrice = searchParams.get("maxPrice");

// Price filter
if (minPrice !== null || maxPrice !== null) {
  query.total = {};

  if (minPrice !== null) {
    query.total.$gte = Number(minPrice);
  }

  if (maxPrice !== null) {
    query.total.$lte = Number(maxPrice);
  }
}

// Pagination
const [data, totalOrders] = await Promise.all([
  Order.find(query)
    .sort({ orderedAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean(),

  Order.countDocuments(query),
]);

    const totalPages = Math.ceil(totalOrders / limit);

    return NextResponse.json(
      {
        success: true,
        message: "All orders fetched successfully.",
        data: data,
        pagination: {
          currentPage: page,
          limit,
          totalOrders,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch orders failed:", error);

     if (
      error instanceof Error &&
      error.message === "FORBIDDEN"
    ) {
      return jsonError("Your account may not have been approved or activated yet, or you may not have the required permissions to access this resource. Please contact support if you need assistance.", 400);
    }

    return jsonError("Internal server error.", 500);
  }
}


export async function POST(req: Request) {
  try {
    const { user, membership } = await requireAuth();

    if (!user?._id) {
      return jsonError("Authentication required.", 401);
    }

    if (
      !membership ||
      !membership.permissions.includes(PERMISSIONS.ORDERS_CREATE)
    ) {
      return jsonError("You do not have permission to create orders.", 403);
    }

    const shopId = membership.shopId;

    if (!shopId || !mongoose.isValidObjectId(shopId)) {
      return jsonError("Invalid shop membership.", 403);
    }

    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return jsonError("Request body must be valid JSON.", 400);
    }

    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError("Invalid order request.", 400, {
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    await connectDB();

    const { items, customer, paymentMethod, discountType,
  discountValue,
  taxType,
  taxValue, notes } =
      parsed.data;

    // Aggregate duplicate product IDs to avoid inconsistent line items.
    const quantities = new Map<string, number>();

    for (const item of items) {
      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity,
      );
    }

    const productIds = [...quantities.keys()];

    // Only allow products belonging to this shop.
    const products = await Product.find({
      _id: { $in: productIds },
      shopId,
    })
      .select("_id name sellingPrice")
      .lean();

    if (products.length !== productIds.length) {
      return jsonError(
        "One or more products do not exist or are not available in this shop.",
        400,
      );
    }

    const productMap = new Map(
      products.map((product) => [String(product._id), product]),
    );

    const orderItems = productIds.map((productId) => {
      const product = productMap.get(productId);

      if (
        !product ||
        !Number.isFinite(product.sellingPrice) ||
        product.sellingPrice < 0
      ) {
        throw new Error("INVALID_PRODUCT_PRICE");
      }

      const quantity = quantities.get(productId)!;
      const unitPrice = product.sellingPrice;
      const total = Math.round(unitPrice * quantity * 100) / 100;

      return {
        productId: product._id,
        productName: product.name,
        quantity,
        unitPrice,
        total,
      };
    });

    const subtotal = Math.round(
      orderItems.reduce((sum, item) => sum + item.total, 0) * 100,
    ) / 100;

    const discount = discountType === "percent"
    ?  Math.round(
      subtotal * (discountValue / 100) * 100,
    ) / 100 : discountValue;

    const taxableAmount = Math.max(0, subtotal - discount);

    const tax = taxType === "percent"
    ? Math.round(
      taxableAmount * (taxValue / 100) * 100,
    ) / 100 : taxValue;

    const total = Math.round((taxableAmount + tax) * 100) / 100;

    // A single atomic increment per shop.
    const counter = await Counter.findOneAndUpdate(
      { _id: `order:${shopId}` },
      { $inc: { seq: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );

    const order = await Order.create({
      shopId,
      orderNumber: counter.seq,
      items: orderItems,
      customer,
      subtotal,
       discountType,
  discountValue,

  taxType,
  taxValue,
      total,
      paymentMethod,
      notes,
      createdBy: user._id,
    });

      const shop = await Shop.findById(shopId)
        .select("timezone");

    const businessDate = getBusinessDate(
        order.createdAt,
        shop.timezone
      );

      await rebuildDailyAnalytics({
        shopId,
        date: businessDate,
        timezone: shop.timezone,
      });


    return NextResponse.json(
      {
        success: true,
        message: "Order created successfully.",
        data: order,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create order failed:", error);

    if (
      error instanceof Error &&
      error.message === "INVALID_PRODUCT_PRICE"
    ) {
      return jsonError("A product has an invalid price.", 400);
    }

    if (error instanceof mongoose.Error.ValidationError) {
      return jsonError("Order validation failed.", 400);
    }

    return jsonError("Internal server error.", 500);
  }
}