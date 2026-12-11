// app/api/auth/login/route.ts

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";

import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Membership } from "@/models/Membership";

import { loginSchema } from "@/lib/auth/auth_validators";
import { verifyPassword } from "@/lib/auth/password";
import { createAccessToken } from "@/lib/auth/jwt";
import { APPROVAL_STATUS } from "@/lib/auth/roles";
import { AUTH_COOKIE_NAME } from "@/lib/auth/cookie";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid credentials",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User
      .findOne({
        email: parsed.data.email,
      })
      .select("+passwordHash");

    if (!user || !user.isActive) {
      return NextResponse.json(
        {
          message: "Invalid credentials",
        },
        { status: 401 }
      );
    }

    const validPassword = await verifyPassword(
      parsed.data.password,
      user.passwordHash
    );

    if (!validPassword) {
      return NextResponse.json(
        {
          message: "Invalid credentials",
        },
        { status: 401 }
      );
    }

    const membership = await Membership.findOne({
      userId: user._id,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true,
    });

    if (!membership) {
      return NextResponse.json(
        {
          message:
            "Your account does not have an approved shop membership.",
        },
        { status: 403 }
      );
    }

    const lastLoginAt = new Date();

    await User.updateOne(
      { _id: user._id },
      {
        $set: { lastLoginAt },
      }
    );

    const sessionId =
      crypto.randomUUID();

    // Create DB session here.

    console.log("🚀 ~ POST ~ user:", user)
    const accessToken =
      await createAccessToken({
        userId: user._id.toString(),
        sessionId,
        shopId: membership.shopId.toString(),
        membershipId: membership._id.toString(),
        role: membership.role,
        name: user.name,
        email: user.email,
        // permissions: membership.permissions,
      });

    const response = NextResponse.json({
      success: true,
    });

    response.cookies.set(
      AUTH_COOKIE_NAME,
      accessToken,
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 60 * 60 * 24,
      }
    );

    return response;
  } catch(error) {
    console.log("🚀 ~ POST ~ error:", error)
    return NextResponse.json(
      {
        message: "Something went wrong",
      },
      { status: 500 }
    );
  }
}
