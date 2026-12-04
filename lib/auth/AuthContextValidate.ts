
import { z } from "zod";

export const AccessTokenSchema = z.object({
  type: z.literal("access"),
  sub: z.string(),
  sid: z.string(),
  shopId: z.string(),
  membershipId: z.string(),
  role: z.string(),
  iss: z.string(),
  aud: z.union([z.string(), z.array(z.string())]),
  iat: z.number(),
  exp: z.number(),
});

export const AuthSessionResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    user: z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
      avatar: z.string().nullable().optional(),
    }),
    membership: z.object({
      id: z.string(),
      shopId: z.string(),
      role: z.string(),
    }),
    sessionId: z.string(),
  }),
});

export type AccessTokenClaims = z.infer<
  typeof AccessTokenSchema
>;
