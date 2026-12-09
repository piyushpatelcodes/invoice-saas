
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { PERMISSIONS } from "@/lib/auth/permissions";
import { requireAuth } from "@/lib/auth/require-auth";
import { connectDB } from "@/lib/db";

import { updateOrderSchema } from "@/lib/validators/orderUpdateValidate";

import { IOrderItem, Order } from "@/models/Orders";
import { Product } from "@/models/Products";

import {
  canTransition,
  ORDER_STATUSES,
  ORDER_TRANSITIONS,
  PAYMENT_STATUSES,
  PAYMENT_TRANSITIONS,
} from "@/constants";
import { getBusinessDate } from "@/lib/analytics/business-date";
import { rebuildDailyAnalytics } from "@/lib/analytics/rebuild-daily-analytics";
import { Shop } from "@/models/Shop";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const jsonError = (
  message: string,
  status: number,
  extra: Record<string, unknown> = {}
) =>
  NextResponse.json(
    { success: false, message, ...extra },
    { status }
  );

const roundMoney = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;



// --------------------------------------------------
// PATCH
// --------------------------------------------------

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const session = await mongoose.startSession();

  try {
    // 1. Authentication

    const { user, membership } = await requireAuth();

    if (!user?._id) {
      return jsonError("Authentication required.", 401);
    }

    // 2. Permission

    if (
      !membership ||
      !membership.permissions.includes(PERMISSIONS.ORDERS_UPDATE)
    ) {
      return jsonError(
        "You do not have permission to update orders.",
        403
      );
    }

    // 3. Validate shop

    const shopId = membership.shopId;

    if (
      !shopId ||
      !mongoose.isValidObjectId(shopId)
    ) {
      return jsonError("Invalid shop membership.", 403);
    }

    // 4. Validate order ID

    const { orderId } = await params;

    if (!mongoose.isValidObjectId(orderId)) {
      return jsonError("Invalid order ID.", 400);
    }

    // 5. Validate JSON

    let body: unknown;

    try {
      body = await req.json();
      console.log("🚀 ~ order update PATCH ~ body:", body)
    } catch {
      return jsonError("Invalid JSON request body.", 400);
    }

    // 6. Validate request using Zod

    const parsed = updateOrderSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError("Invalid order update.", 400, {
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const input = parsed.data;

    await connectDB();

    let updatedOrder: unknown = null;

    // 7. Atomic database transaction

    await session.withTransaction(async () => {

      // Always scope order access to authenticated shop.

      const order = await Order.findOne({
        _id: orderId,
        shopId,
      }).session(session);

      if (!order) {
        throw new Error("ORDER_NOT_FOUND");
      }
      const isItemOperation =
  input.action === "add_items" ||
  input.action === "remove_items" ||
  input.action === "update_quantity";

if (
  isItemOperation &&
  [
    ORDER_STATUSES.COMPLETED,
    ORDER_STATUSES.CANCELLED,
  ].includes(order.status as never)
) {
  throw new Error("ORDER_LOCKED");
}

      // --------------------------------------------
      // A. Update order status
      // --------------------------------------------

      if (input.action === "update_status") {

        if (
          !canTransition(
            order.status,
            input.status,
            ORDER_TRANSITIONS
          )
        ) {
          throw new Error("INVALID_ORDER_TRANSITION");
        }

        order.status = input.status;
      }

      // --------------------------------------------
      // B. Update payment status
      // --------------------------------------------

      else if (input.action === "update_payment") {

        if (
          !canTransition(
            order.paymentStatus,
            input.paymentStatus,
            PAYMENT_TRANSITIONS
          )
        ) {
          throw new Error("INVALID_PAYMENT_TRANSITION");
        }

        // IMPORTANT:
        // In a real payment integration, paid/refunded
        // should be confirmed by your payment provider.
        // Do not trust a client request to confirm payment.

        order.paymentStatus = input.paymentStatus;
      }

      // --------------------------------------------
      // C. Add items
      // --------------------------------------------

      else if (input.action === "add_items") {

        const quantities = new Map<string, number>();

        for (const item of input.items) {
          const id = item.productId.toLowerCase();

          quantities.set(
            id,
            (quantities.get(id) ?? 0) + item.quantity
          );
        }

        const productIds = [...quantities.keys()];

        const products = await Product.find({
          _id: { $in: productIds },
          shopId,
        })
          .select("_id name sellingPrice")
          .session(session)
          .lean();

        if (products.length !== productIds.length) {
          throw new Error("INVALID_PRODUCTS");
        }

    const existingItems = new Map<string, IOrderItem>(
  order.items.map((item: IOrderItem): [string, IOrderItem] => [
    String(item.productId),
    item,
  ])
);

        for (const product of products) {

          if (
            !Number.isFinite(product.sellingPrice) ||
            product.sellingPrice < 0
          ) {
            throw new Error("INVALID_PRODUCT_PRICE");
          }

          const productId = String(product._id);

          const quantity = quantities.get(productId)!;

          const existing = existingItems.get(productId);

          if (existing) {
            const newQuantity = existing.quantity + quantity;

            if (newQuantity > 10000) {
              throw new Error("INVALID_QUANTITY");
            }

            existing.quantity = newQuantity;

            existing.total = roundMoney(
              existing.quantity * existing.unitPrice
            );

          } else {

            order.items.push({
              productId: product._id,
              productName: product.name,
              quantity,
              unitPrice: product.sellingPrice,
              total: roundMoney(
                product.sellingPrice * quantity
              ),
            });
          }
        }
      }

      // --------------------------------------------
      // D. Remove items
      // --------------------------------------------

      else if (input.action === "remove_items") {

        const ids = new Set(
          input.productIds.map((id) => id.toLowerCase())
        );

        const existingIds = new Set(
          order.items.map((item: IOrderItem) =>
            String(item.productId)
          )
        );

        if ([...ids].some((id) => !existingIds.has(id))) {
          throw new Error("ITEM_NOT_FOUND");
        }

        order.items = order.items.filter(
          (item: IOrderItem) =>
            !ids.has(String(item.productId))
        );

        if (order.items.length === 0) {
          throw new Error("ORDER_MUST_HAVE_ITEMS");
        }
      }

      // --------------------------------------------
      // E. Update quantity
      // --------------------------------------------

      else if (input.action === "update_quantity") {

        const item = order.items.find(
          (item: IOrderItem) =>
            String(item.productId) === input.productId
        );

        if (!item) {
          throw new Error("ITEM_NOT_FOUND");
        }

        item.quantity = input.quantity;

        item.total = roundMoney(
          item.unitPrice * item.quantity
        );
      }

      // --------------------------------------------
      // F. Recalculate financial values
      // Only when items change.
      // --------------------------------------------

      if (
        input.action === "add_items" ||
        input.action === "remove_items" ||
        input.action === "update_quantity"
      ) {

        const subtotal = roundMoney(
          order.items.reduce(
            (sum: number, item: IOrderItem) =>
              sum + item.total,
            0
          )
        );

        const discountPercent = order.discountPercent ?? 0;
        const taxPercent = order.taxPercent ?? 0;

        const discount = roundMoney(
          subtotal * (discountPercent / 100)
        );

        const taxableAmount = Math.max(
          0,
          subtotal - discount
        );

        const tax = roundMoney(
          taxableAmount * (taxPercent / 100)
        );

        const total = roundMoney(
          taxableAmount + tax
        );

        order.subtotal = subtotal;
        order.discount = discount;
        order.tax = tax;
        order.total = total;
      }

      // 8. Validate and save

      await order.save({ session });

       const shop = await Shop.findById(shopId)
        .select("timezone")
        .session(session);

       const affectedDate = getBusinessDate(
        order.createdAt,
        shop.timezone
      );

       await rebuildDailyAnalytics({
        shopId,
        date: affectedDate,
        timezone: shop.timezone,
        session,
      });

      updatedOrder = order.toObject();
    });

    return NextResponse.json(
      {
        success: true,
        message: "Order updated successfully.",
        data: updatedOrder,
      },
      { status: 200 }
    );

  } catch (error) {

    console.error("Update order failed:", error);

    if (error instanceof Error) {

      switch (error.message) {

        case "ORDER_NOT_FOUND":
          return jsonError("Order not found.", 404);

        case "ORDER_LOCKED":
          return jsonError("Completed or cancelled orders cannot be modified.", 409);

        case "INVALID_ORDER_TRANSITION":
          return jsonError(
            "This order status transition is not allowed.",
            409
          );

        case "INVALID_PAYMENT_TRANSITION":
          return jsonError(
            "This payment status transition is not allowed.",
            409
          );

        case "INVALID_PRODUCTS":
          return jsonError(
            "One or more products do not exist or are unavailable in this shop.",
            400
          );

        case "INVALID_PRODUCT_PRICE":
          return jsonError(
            "A product has an invalid price.",
            400
          );

        case "INVALID_QUANTITY":
          return jsonError(
            "The resulting quantity exceeds the allowed limit.",
            400
          );

        case "ITEM_NOT_FOUND":
          return jsonError(
            "One or more order items were not found.",
            404
          );

        case "ORDER_MUST_HAVE_ITEMS":
          return jsonError(
            "An order must contain at least one item.",
            400
          );
      }
    }

    if (error instanceof mongoose.Error.ValidationError) {
      return jsonError("Order validation failed.", 400);
    }

    if (error instanceof mongoose.Error.VersionError) {
      return jsonError(
        "This order was modified by another user. Refresh and try again.",
        409
      );
    }

    return jsonError("Internal server error.", 500);

  } finally {
    await session.endSession();
  }
}
