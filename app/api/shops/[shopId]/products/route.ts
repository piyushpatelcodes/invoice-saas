
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { requireAuth } from "@/lib/auth/require-auth";
import { APPROVAL_STATUS } from "@/lib/auth/roles";
import { Membership } from "@/models/Membership";
import { Product } from "@/models/Products";
import { connectDB } from "@/lib/db";

type RouteContext = {
  params: Promise<{ shopId: string }>;
};

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { success: false, message },
    { status },
  );
}

export async function GET(
  _request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const { user } = await requireAuth();
    const { shopId } = await params;

    if (!Types.ObjectId.isValid(shopId)) {
      return jsonError("Invalid shop ID", 400);
    }

    await connectDB();

    const shopObjectId = new Types.ObjectId(shopId);

    const membership = await Membership.findOne({
      userId: user._id,
      shopId: shopObjectId,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true,
    }).lean();

    if (!membership) {
      return jsonError(
        "You are not authorized to access this shop",
        403,
      );
    }

    const products = await Product.find({
      shopId: shopObjectId,
      isActive: true,
      isAvailable: true,
    })
      .select(
        "_id name description category sellingPrice isAvailable isActive",
      )
      .sort({ "category.sortOrder": 1, sortOrder: 1, name: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: products.map((product) => ({
        ...product,
        _id: product._id.toString(),
        category: {
          name: product.category.name,
        },
      })),
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return jsonError("Authentication required", 401);
      }

      if (error.message === "FORBIDDEN") {
        return jsonError("Access denied", 403);
      }
    }

    console.error("Products fetch failed:", error);

    return jsonError("Internal server error", 500);
  }
}
