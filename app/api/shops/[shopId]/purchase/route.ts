import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { requireAuth } from "@/lib/auth/require-auth";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { APPROVAL_STATUS } from "@/lib/auth/roles";
import { Membership } from "@/models/Membership";

import { createPurchase, PurchaseServiceError } from "@/services/bulk-create-purchase";
import { createPurchaseSchema } from "@/lib/validators/PurchaseValidate";
import { connectDB } from "@/lib/db";

import "@/models/InventoryItem";
import "@/models/Purchase";

type RouteContext = {
  params: Promise<{ shopId: string }>;
};

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { success: false, message },
    { status }
  );
}

export async function POST(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { user } = await requireAuth();
    const { shopId } = await params;

    if (!Types.ObjectId.isValid(shopId)) {
      return jsonError("Invalid shop ID", 400);
    }

    const shopObjectId = new Types.ObjectId(shopId);

    await connectDB();

    const membership = await Membership.findOne({
      userId: user._id,
      shopId: shopObjectId,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true,
    })
      .select("permissions")
      .lean();

    if (!membership) {
      return jsonError(
        "You are not authorized to access this shop",
        403
      );
    }

    
    if (
      !membership.permissions.includes(
        PERMISSIONS.INVENTORY_CREATE
      )
    ) {
      return jsonError(
        "You do not have permission to create purchases",
        403
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid JSON request body", 400);
    }

    const validation = createPurchaseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    const purchase = await createPurchase(
      shopObjectId,
      new Types.ObjectId(user._id),
      validation.data
    );

    return NextResponse.json(
      {
        success: true,
        message: "Purchase created successfully",
        data: purchase,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return jsonError("Authentication required", 401);
      }

      if (error.message === "FORBIDDEN") {
        return jsonError("Access denied", 403);
      }
    }

    if (error instanceof PurchaseServiceError) {
      return jsonError(error.message, error.statusCode);
    }

    // Duplicate key can occur if concurrent requests try to create
    // the same inventory item at the same time.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return jsonError(
        "An inventory item was created concurrently. Please retry the purchase.",
        409
      );
    }

    console.error("Purchase creation failed:", error);

    return jsonError("Internal server error", 500);
  }
}