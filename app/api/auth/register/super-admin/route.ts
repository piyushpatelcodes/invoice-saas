import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { cookies } from "next/headers";

import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Shop } from "@/models/Shop";
import { Membership } from "@/models/Membership";

import { hashPassword } from "@/lib/auth/password";

import { ROLES, APPROVAL_STATUS } from "@/lib/auth/roles";

import { ROLE_PERMISSIONS } from "@/lib/auth/permissions";
import { requireAuth } from "@/lib/auth/require-auth";

// get super admin details
export async function GET() {
  try {
    const { membership } = await requireAuth();
    await connectDB();

    if (membership.role !== ROLES.SUPERADMIN) {
      return NextResponse.json(
        {
          success: false,
          message: "FORBIDDEN",
        },
        { status: 403 },
      );
    }

    const user_info = await Membership.findOne(
      {
        role: ROLES.SUPERADMIN,
      },
      {
        _id: 0,
      },
    )
      .populate({
        path: "userId",
        select: "name email phone -_id",
      })
      .populate({
        path: "shopId",
        select: "name currency timezone -_id",
      })
      .lean();

    if (!user_info) {
      return NextResponse.json(
        {
          success: false,
          message: "Super admin not found",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      user_info,
    });
  } catch (error) {
    console.error("SYSTEM_BOOTSTRAP_ERROR_GET_SA", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to get initialized system",
      },
      { status: 500 },
    );
  }
}

// create super admin, runs only 1 time
export async function POST(req: Request) {
  try {
    await connectDB();

    /*
     * IMPORTANT:
     * This endpoint must only be usable during
     * initial system setup.
     */
    const existingSuperadmin = await Membership.exists({
      role: ROLES.SUPERADMIN,
    });

    if (existingSuperadmin) {
      return NextResponse.json(
        {
          success: false,
          message: "System is already initialized",
        },
        { status: 409 },
      );
    }

    const body = await req.json();

    const { name, email, phone, password, shopName } = body;

    if (!name || !email || !password || !shopName) {
      return NextResponse.json(
        {
          success: false,
          message: "name, email, password and shopName are required",
        },
        { status: 400 },
      );
    }

    const passwordHash = await hashPassword(password);

    const session = await mongoose.startSession();

    try {
      let createdUser;
      let createdShop;
      let createdMembership;

      await session.withTransaction(async () => {
        /*
         * 1. Create superadmin
         */
        const users = await User.create(
          [
            {
              name,
              email,
              phone,
              passwordHash,

              systemRole: ROLES.SUPERADMIN,

              isActive: true,
            },
          ],
          { session },
        );

        createdUser = users[0];

        /*
         * 2. Create shop
         */
        const shops = await Shop.create(
          [
            {
              name: shopName,

              isActive: true,
            },
          ],
          { session },
        );

        createdShop = shops[0];

        /*
         * 3. Give superadmin access to the shop
         *
         * Use whatever your highest shop-level role
         * is called. "owner" is an example.
         */
        const memberships = await Membership.create(
          [
            {
              userId: createdUser._id,

              shopId: createdShop._id,

              role: ROLES.SUPERADMIN,

              permissions: ROLE_PERMISSIONS.superadmin,

              approvalStatus: APPROVAL_STATUS.APPROVED,

              isActive: true,

              joinedAt: new Date(),
              approvedAt: new Date(),
              //   approvedBy:
              //     createdUser._id,
            },
          ],
          { session },
        );

        createdMembership = memberships[0];
      });

      return NextResponse.json(
        {
          success: true,
          message: "System initialized successfully",

          data: {
            userId: createdUser!._id.toString(),

            shopId: createdShop!._id.toString(),

            membershipId: createdMembership!._id.toString(),

            systemRole: createdUser!.systemRole,

            shopRole: createdMembership!.role,
          },
        },
        { status: 201 },
      );
    } finally {
      await session.endSession();
    }
  } catch (error) {
    console.error("SYSTEM_BOOTSTRAP_ERROR", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to initialize system",
      },
      { status: 500 },
    );
  }
}
