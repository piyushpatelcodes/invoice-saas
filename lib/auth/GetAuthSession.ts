import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { z } from "zod";

import { AUTH_COOKIE_NAME } from "./cookie";

import type { AuthSession } from "@/types/auth";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET!,
);

const AccessTokenSchema = z.object({
  type: z.literal("access"),
  sid: z.string().min(1),

  shopId: z.string().regex(/^[a-f\d]{24}$/i),
  membershipId: z.string().regex(/^[a-f\d]{24}$/i),

  role: z.string().min(1),

  sub: z.string().regex(/^[a-f\d]{24}$/i),

  name: z.string().min(1),
  email: z.string().email(),
  avatar: z.string().nullable().optional(),
});

export const getAuthSession = cache(
  async (): Promise<AuthSession | null> => {
    const cookieStore = await cookies();

    const token = cookieStore.get(
      AUTH_COOKIE_NAME,
    )?.value;
    console.log("🚀 ~ getauthsession token:", token)

    if (!token) return null;

    try {
      const { payload } = await jwtVerify(
        token,
        JWT_SECRET,
        {
          algorithms: ["HS256"],
          issuer: process.env.JWT_ISSUER,
          audience: process.env.JWT_AUDIENCE,
        },
      );
      console.log("🚀 ~ getauthsession payload:", payload)

      const parsed = AccessTokenSchema.safeParse(payload);
      console.log("🚀 ~getauthsession  parsed:", parsed)

      if (!parsed.success) {
        return null;
      }

      const claims = parsed.data;
      console.log("🚀 ~ claims:", claims)

      return {
        user: {
          id: claims.sub,
          name: claims.name,
          email: claims.email,
          // avatar: claims.avatar ?? null,
        },

        membership: {
          id: claims.membershipId,
          shopId: claims.shopId,
          role: claims.role,
        },

        sessionId: claims.sid,
      };
    } catch {
      return null;
    }
  },
);