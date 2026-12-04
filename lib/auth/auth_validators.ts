import { z } from "zod";
import { ROLES } from "./roles";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(8)
    .max(128),
});

export const createStaffSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100),

  email: z
    .string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(8)
    .max(128),
});

export const joinShopSchema = z.object({
  shopId: z
    .string()
    .regex(/^[a-f\d]{24}$/i),
});

export const approveMemberSchema = z.object({
  userId: z
    .string()
    .regex(/^[a-f\d]{24}$/i),

  role: z
    .enum([ROLES.STAFF, ROLES.GUEST])
    .default(ROLES.STAFF),
});



const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .max(128, "Password is too long");

const baseRegistrationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100),

  email: z
    .string()
    .trim()
    .email()
    .transform((email) => email.toLowerCase()),

  phone: z
    .string()
    .trim()
    .max(30)
    .optional(),

  password: passwordSchema,
});


// Public registration
export const publicRegistrationSchema =
  baseRegistrationSchema;


// Staff registration
export const staffRegistrationSchema =
  baseRegistrationSchema.extend({
    shopId: z
      .string()
      .regex(
        /^[a-f\d]{24}$/i,
        "Invalid shop ID"
      ),
  });


// Admin-created member
export const adminCreateMemberSchema =
  baseRegistrationSchema.extend({
    role: z.enum([ROLES.STAFF, ROLES.GUEST]),
  });

export const AddressZodSchema = z.object({
  addressLine1: z.string().trim().optional(),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  postalCode: z.string().trim().optional(),
  country: z.string().trim().optional(),
});


// Superadmin creates shop admin
export const createAdminSchema =
  baseRegistrationSchema.extend({
    shop: z.object({
      name: z.string().trim().min(1, "Shop name is required"),

      phone: z.string().trim().optional(),

      email: z.string().trim().toLowerCase().optional(),

      address: AddressZodSchema.optional(),

      currency: z
        .string()
        .trim()
        .default("INR"),

      timezone: z
        .string()
        .trim()
        .default("Asia/Kolkata"),
    }),
  });

  export const batchApprovalSchema = z.object({
  membershipIds: z
    .array(
      z.string().regex(/^[a-f\d]{24}$/i, "Invalid membership ID"),
    )
    .min(1, "Select at least one membership")
    .max(100, "You can approve at most 100 memberships at once")
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "Duplicate membership IDs are not allowed",
    ),
});