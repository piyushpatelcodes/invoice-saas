import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { requireAuth } from "@/lib/auth/require-auth";
import {
  PERMISSIONS,
  requireShopPermission,
  ROLE_PERMISSIONS,
} from "@/lib/auth/permissions";
import { hashPassword } from "@/lib/auth/password";
import { adminCreateMemberSchema } from "@/lib/auth/auth_validators";
import { APPROVAL_STATUS, ROLES } from "@/lib/auth/roles";

import { User } from "@/models/User";
import { Membership } from "@/models/Membership";
import { Shop } from "@/models/Shop";


function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, message },
    { status },
  );
}

export async function POST(
  req: Request,
) {
  try {
    // 1. Authenticate first.
    const auth = await requireAuth();
    const { user, membership } = auth;

    const isSuperadmin =
      membership.role === ROLES.SUPERADMIN;

    let shopId: string | null;
    let membershipId: string;
    let userId: string;

    // 2. Resolve the authorized shop and identity.
    if (isSuperadmin) {
      // Only superadmins may choose the target shop.
      const { searchParams } = new URL(req.url);
      if( searchParams.get("shopId") == null){
        return errorResponse("Invalid shop ID", 400);
      }
      shopId = searchParams?.get("shopId");

      if (!mongoose.isValidObjectId(shopId)) {
        return errorResponse("Invalid shop ID", 400);
      }

      // Prevent targeting the superadmin's own fake shop.
      if (membership.shopId.toString() === shopId) {
        return errorResponse(
          "Cannot create members in the superadmin's own shop",
          403,
        );
      }

      const shopExists = await Shop.exists({ _id: shopId });

      if (!shopExists) {
        return errorResponse("Shop not found", 404);
      }

      // Superadmin's own membership is not the target membership.
      membershipId = membership._id.toString();
      userId = user._id.toString();
    } else {
      // Regular users cannot choose another tenant.
     
      // 3. Check permission using the authenticated membership.
      requireShopPermission(
        membership.shopId,
        PERMISSIONS.MEMBERS_CREATE,
      );

      shopId = membership.shopId.toString();
      membershipId = membership._id.toString();
      userId = user._id.toString();
    }

    // 5. Validate request body.
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return errorResponse("Invalid JSON request body", 400);
    }

    const parsed = adminCreateMemberSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid member data",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { name, email, phone, password, role } = parsed.data;

    if (role !== ROLES.STAFF && role !== ROLES.GUEST) {
      return errorResponse("Invalid member role", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const now = new Date();

    const session = await mongoose.startSession();

    let result:
      | {
          userId: string;
          membershipId: string;
          role: string;
          approvalStatus: string;
          userCreated: boolean;
        }
      | undefined;

    try {
      await session.withTransaction(async () => {
        let targetUser = await User.findOne({
          email: normalizedEmail,
        }).session(session);

        let userCreated = false;

        if (targetUser && !targetUser.isActive) {
          throw new Error("ACCOUNT_INACTIVE");
        }

        if (!targetUser) {
          const passwordHash = await hashPassword(password);

          const [createdUser] = await User.create(
            [
              {
                name,
                email: normalizedEmail,
                phone,
                passwordHash,
                isActive: true,
              },
            ],
            { session },
          );

          targetUser = createdUser;
          userCreated = true;
        }

        const existingMembership = await Membership.exists({
          userId: targetUser._id,
          shopId,
        }).session(session);

        if (existingMembership) {
          throw new Error("MEMBER_EXISTS");
        }

        const [createdMembership] = await Membership.create(
          [
            {
              userId: targetUser._id,
              shopId,
              role,
              permissions: ROLE_PERMISSIONS[role],
              approvalStatus: APPROVAL_STATUS.PENDING,
              isActive: true,
              joinedAt: now,
            },
          ],
          { session },
        );

        result = {
          userId: targetUser._id.toString(),
          membershipId: createdMembership._id.toString(),
          role: createdMembership.role,
          approvalStatus: createdMembership.approvalStatus,
          userCreated,
        };
      });
    } finally {
      await session.endSession();
    }

    if (!result) {
      throw new Error("MEMBER_CREATION_FAILED");
    }

    return NextResponse.json(
      {
        success: true,
        message:  `${role} member created and awaiting approval`,
        data: {
          ...result,
          createdBy: {
            userId,
            membershipId,
            shopId,
          },
        },
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    const code =
      error instanceof Error ? error.message : "";

    if (code === "UNAUTHORIZED") {
      return errorResponse("Authentication required", 401);
    }

    if (code === "FORBIDDEN") {
      return errorResponse("Access denied", 403);
    }

    if (code === "MEMBER_EXISTS") {
      return errorResponse(
        "User is already a member of this shop",
        409,
      );
    }

    if (code === "ACCOUNT_INACTIVE") {
      return errorResponse("Account is inactive", 409);
    }

    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      return errorResponse(
        "User or membership already exists",
        409,
      );
    }

    console.error("CREATE_MEMBER_ERROR", error);

    return errorResponse("Unable to create member", 500);
  }
}