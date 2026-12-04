
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db";

import { User } from "@/models/User";
import { Shop } from "@/models/Shop";
import { Membership } from "@/models/Membership";

import { hashPassword } from "@/lib/auth/password";

import {
  staffRegistrationSchema,
} from "@/lib/auth/auth_validators";

import {
  ROLES,
  APPROVAL_STATUS,
} from "@/lib/auth/roles";
import {
  ROLE_PERMISSIONS
} from "@/lib/auth/permissions";

// staff/guest self register
export async function POST(
  req: Request,
) {


  try {
    const body = await req.json();

    const parsed =
      staffRegistrationSchema.safeParse({
        ...body,
      });

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid registration data",
          errors:
            parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectDB();

    const shop = await Shop.findOne({
      _id: body.shopId,
      isActive: true,
    }).lean();

    if (!shop) {
      return NextResponse.json(
        {
          success: false,
          message: "Shop not found",
        },
        { status: 404 }
      );
    }

    /*
     * Check email before creating anything.
     */
    const existingUser =
      await User.findOne({
        email: parsed.data.email,
      }).lean();

    /*
     * Existing user:
     * create only the membership.
     */
    if (existingUser) {
      const existingMembership =
        await Membership.findOne({
          userId: existingUser._id,
          shopId: body.shopId,
        }).lean();

      if (existingMembership) {
        return NextResponse.json(
          {
            success: false,
            message:
              "You already have a membership for this shop",
          },
          { status: 409 }
        );
      }

      const membership =
        await Membership.create({
          userId: existingUser._id,
          shopId: body.shopId,

          role: ROLES.GUEST,

          permissions:
            ROLE_PERMISSIONS.guest,

          approvalStatus:
            APPROVAL_STATUS.PENDING,

          isActive: true,

          joinedAt: null,
        });

      return NextResponse.json(
        {
          success: true,
          message:
            "Staff request submitted for approval",
          data: {
            membershipId:
              membership._id.toString(),
            status:
              membership.approvalStatus,
          },
        },
        { status: 201 }
      );
    }

    /*
     * New user + membership should be atomic.
     */
    const session =
      await mongoose.startSession();

    try {
      let createdUser;
      let createdMembership;

      await session.withTransaction(
        async () => {
          const passwordHash =
            await hashPassword(
              parsed.data.password
            );

          const users =
            await User.create(
              [
                {
                  name: parsed.data.name,
                  email: parsed.data.email,
                  phone: parsed.data.phone,
                  passwordHash,

                  // systemRole: "user",

                  isActive: true,
                },
              ],
              { session }
            );

          createdUser = users[0];

          const memberships =
            await Membership.create(
              [
                {
                  userId: createdUser._id,
                  shopId: body.shopId,

                  role: ROLES.STAFF,

                  permissions:
                    ROLE_PERMISSIONS.staff,

                  approvalStatus:
                    APPROVAL_STATUS.PENDING,

                  isActive: true,

                  joinedAt: null,
                },
              ],
              { session }
            );

          createdMembership =
            memberships[0];
        }
      );

      return NextResponse.json(
        {
          success: true,
          message:
            "Staff registration submitted for approval",
          data: {
            userId:
              createdUser!._id.toString(),

            membershipId:
              createdMembership!._id.toString(),

            status:
              createdMembership!.approvalStatus,
          },
        },
        { status: 201 }
      );
    } finally {
      await session.endSession();
    }
  } catch (error) {
    console.error(
      "STAFF_REGISTRATION_ERROR",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to submit staff registration",
      },
      { status: 500 }
    );
  }
}
