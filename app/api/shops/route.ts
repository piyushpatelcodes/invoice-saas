import { NextRequest, NextResponse } from "next/server";

import { requireAuth } from "@/lib/auth/require-auth";
import { APPROVAL_STATUS, ROLES } from "@/lib/auth/roles";
import { Shop } from "@/models/Shop";
import { Membership } from "@/models/Membership";

const PAGE_SIZES = [10, 25, 50] as const;
const DEFAULT_PAGE_SIZE = 10;

// get all shops for superadmin(with pagination) and get your shop for others
export async function GET(request: NextRequest) {
  try {
    const { membership, user } = await requireAuth();

    if (membership.role !== ROLES.SUPERADMIN) {
      const shop = await Shop.findById(membership.shopId).lean();
        const currentUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: membership.role,
      joinedAt: membership.joinedAt,
      lastLoginAt: membership.lastLoginAt,
    };

      if (!shop) {
        return NextResponse.json(
          {
            success: false,
            message: "Shop not found",
          },
          { status: 404 },
        );
      }

      return NextResponse.json(
        {
          success: true,
          data: shop,
          user: currentUser,
        },
        { status: 200 },
      );
    }

    const { searchParams } = new URL(request.url);

    const rawPage = searchParams.get("page");
    const rawLimit = searchParams.get("limit");

    const page = rawPage === null ? 1 : Number(rawPage);
    const limit = rawLimit === null
      ? DEFAULT_PAGE_SIZE
      : Number(rawLimit);

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(limit) ||
      !PAGE_SIZES.includes(limit as (typeof PAGE_SIZES)[number])
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid pagination parameters",
          allowedPageSizes: [...PAGE_SIZES],
        },
        { status: 400 },
      );
    }

    const filter = {
      _id: { $ne: membership.shopId },
    };

    const [shops, total] = await Promise.all([
      Shop.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Shop.countDocuments(filter),
    ]);

    const shopIds = shops.map((shop) => shop._id);

    const adminMemberships = await Membership.find({
      shopId: { $in: shopIds },
      role: ROLES.ADMIN,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true,
    })
      .select("shopId userId role")
      .populate({
        path: "userId",
        select: "name email phone",
      })
      .lean();

    const adminByShop = new Map(
      adminMemberships.map((item) => [
        item.shopId.toString(),
        item,
      ]),
    );

    const data = shops.map((shop) => {
      const admin = adminByShop.get(shop._id.toString());

      const user =
        admin?.userId &&
        typeof admin.userId === "object" &&
        "email" in admin.userId
          ? admin.userId
          : null;
      console.log("🚀 ~ GET ~ user:", user)

      return {
        ...shop,
        user: user
          ? {
              name: user.name,
              email: user.email,
              phone: user.phone,
              role: admin?.role,
            }
          : null,
      };
    });

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        success: true,
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
          pageSizes: [...PAGE_SIZES],
        },
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    const code =
      error instanceof Error ? error.message : "";

    if (code === "UNAUTHORIZED") {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required",
        },
        { status: 401 },
      );
    }

    if (code === "FORBIDDEN") {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied",
        },
        { status: 403 },
      );
    }

    console.error("GET /api/shop error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}