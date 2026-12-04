import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { requireAuth } from "@/lib/auth/require-auth";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { APPROVAL_STATUS } from "@/lib/auth/roles";
import { Membership } from "@/models/Membership";
import { bulkCreateProducts } from "@/services/bulk-create-products";
import { bulkCreateProductsSchema } from "@/lib/validators/ProductValidate";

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


    const membership = await Membership.findOne({
      userId: user._id,
      shopId: shopObjectId,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true,
    }).lean();

    if (!membership) {
      return jsonError(
        "You are not authorized to access this shop",
        403
      );
    }

    if (
         !membership.permissions.includes(PERMISSIONS.PRODUCTS_CREATE)
       ) {
         return jsonError("You do not have permission to create products.", 403);
       }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid JSON request body", 400);
    }

    const validation =
      bulkCreateProductsSchema.safeParse(body);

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

    // 6. Insert products using the authorized shop ID.
    const result = await bulkCreateProducts(
      shopObjectId,
      validation.data.products
    );

    const hasSkipped = result.skippedNames.length > 0;

    return NextResponse.json(
      {
        success: !hasSkipped,
        message: hasSkipped
          ? "Batch processed with some products skipped"
          : "Products created successfully",
        data: {
          requestedCount: validation.data.products.length,
          insertedCount: result.insertedCount,
          skippedCount: result.skippedNames.length,
          skippedNames: result.skippedNames,
        },
      },
      { status: hasSkipped ? 200 : 201 }
    );
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return jsonError("Authentication required", 401);
      }

      if (error.message === "FORBIDDEN") {
        return jsonError("Access denied", 403);
      }
    }

    console.error("Bulk product creation failed:", error);

    return jsonError("Internal server error", 500);
  }
}