import { NextResponse } from "next/server";
import mongoose, { Types } from "mongoose";

import { connectDB } from "@/lib/db";
import { Membership } from "@/models/Membership";
import { requireAuth } from "@/lib/auth/require-auth";
import {
  APPROVAL_STATUS,
  ROLES,
  type Role,
} from "@/lib/auth/roles";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { batchApprovalSchema } from "@/lib/auth/auth_validators";

type RouteContext = {
  params: Promise<{ shopId: string }>;
};

const APPROVABLE_ROLES: Record<Role, readonly Role[]> = {
  superadmin: [ROLES.ADMIN, ROLES.STAFF, ROLES.GUEST],
  admin: [ROLES.STAFF, ROLES.GUEST],
  staff: [],
  guest: [],
};

const jsonError = (message: string, status: number, extra = {}) =>
  NextResponse.json(
    { success: false, message, ...extra },
    { status },
  );

class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

// approave any role by anybody respecting the user's permissions

export async function POST(
  req: Request,
  { params }: RouteContext,
) {
  try {
    // 1. Authenticate.
    let auth: Awaited<ReturnType<typeof requireAuth>>;

    try {
      auth = await requireAuth();
    } catch (error) {
      if (error instanceof Error && error.message === "UNAUTHORIZED") {
        return jsonError("Unauthorized.", 401);
      }

      if (error instanceof Error && error.message === "FORBIDDEN") {
        return jsonError("Forbidden.", 403);
      }

      throw error;
    }

    const actorId = auth.user._id;

    const { shopId } = await params;

    if (!mongoose.isValidObjectId(shopId)) {
      return jsonError("Invalid shop ID.", 400);
    }

    const shopObjectId = new Types.ObjectId(shopId);

    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return jsonError("Invalid JSON body.", 400);
    }

    const parsed = batchApprovalSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError("Invalid approval request.", 400, {
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const requestedIds = parsed.data.membershipIds;

    if (new Set(requestedIds).size !== requestedIds.length) {
      return jsonError(
        "Duplicate membership IDs are not allowed.",
        400,
      );
    }

    const membershipIds = requestedIds.map(
      (id) => new Types.ObjectId(id),
    );

    await connectDB();

    // 4. Resolve the actor's actual authorization for this shop.
    // Do not trust auth.membership as the shop membership:
    // requireAuth() currently loads an arbitrary approved membership.
    const actorMemberships = await Membership.find({
      userId: actorId,
      isActive: true,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      $or: [
        { role: ROLES.SUPERADMIN },
        {
          shopId: shopObjectId,
          role: ROLES.ADMIN,
          permissions: PERMISSIONS.MEMBERS_UPDATE,
        },
      ],
    })
      .select("role shopId")
      .lean();

    const isSuperadmin = actorMemberships.some(
      (membership) => membership.role === ROLES.SUPERADMIN,
    );

    const isShopAdmin = actorMemberships.some(
      (membership) =>
        membership.role === ROLES.ADMIN &&
        membership.shopId?.equals(shopObjectId),
    );

    const actorRole: Role | null = isSuperadmin
      ? ROLES.SUPERADMIN
      : isShopAdmin
        ? ROLES.ADMIN
        : null;

    if (!actorRole) {
      return jsonError(
        "You cannot approve memberships for this shop.",
        403,
      );
    }

    const allowedRoles = APPROVABLE_ROLES[actorRole];

    // 5. Perform all validation and updates in one transaction.
    const session = await mongoose.startSession();

    let approvedCount = 0;

    try {
      await session.withTransaction(async () => {
        const targets = await Membership.find({
          _id: { $in: membershipIds },
          shopId: shopObjectId,
        })
          .select("_id userId role approvalStatus isActive")
          .session(session)
          .lean();

        if (targets.length !== membershipIds.length) {
          throw new HttpError(
            "One or more memberships were not found in this shop.",
            404,
          );
        }

        const invalidTargets = targets.filter(
          (target) =>
            target.userId.equals(actorId) ||
            !allowedRoles.includes(target.role as Role) ||
            target.approvalStatus !== APPROVAL_STATUS.PENDING ||
            !target.isActive,
        );

        if (invalidTargets.length > 0) {
          throw new HttpError(
            "Some memberships are ineligible for approval. No memberships were changed.",
            409,
          );
        }

        // Conditional update protects against stale eligibility checks.
        const result = await Membership.updateMany(
          {
            _id: { $in: membershipIds },
            shopId: shopObjectId,
            role: { $in: [...allowedRoles] },
            approvalStatus: APPROVAL_STATUS.PENDING,
            isActive: true,
            userId: { $ne: actorId },
          },
          {
            $set: {
              approvalStatus: APPROVAL_STATUS.APPROVED,
              approvedAt: new Date(),
            },
          },
          {
            session,
            runValidators: true,
          },
        );

        if (result.modifiedCount !== membershipIds.length) {
          throw new HttpError(
            "Memberships changed during approval. Refresh and try again.",
            409,
          );
        }

        approvedCount = result.modifiedCount;
      });
    } finally {
      await session.endSession();
    }

    return NextResponse.json({
      success: true,
      message: "Memberships approved successfully.",
      data: {
        approvedCount,
        membershipIds: requestedIds,
      },
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonError(error.message, error.status);
    }

    console.error("BATCH_MEMBERSHIP_APPROVAL_ERROR", error);

    return jsonError("Unable to approve memberships.", 500);
  }
}