import { PAYMENT_METHODS } from "@/constants";
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ObjectId");

const orderItemSchema = z.strictObject({
  productId: objectIdSchema,
  quantity: z.number().int().min(1).max(10_000),
});

const customerSchema = z
  .strictObject({
    name: z.string().trim().max(120).optional(),
    phone: z.string().trim().max(30).optional(),
  })
  .optional();

export const createOrderSchema = z.strictObject({
  items: z.array(orderItemSchema).min(1).max(100),
  notes: z.string().trim().optional(),

  customer: customerSchema,

  paymentMethod: z.enum(
    Object.values(PAYMENT_METHODS) as [
      (typeof PAYMENT_METHODS)[keyof typeof PAYMENT_METHODS],
      ...(typeof PAYMENT_METHODS)[keyof typeof PAYMENT_METHODS][],
    ],
  ),

  // Percentage discount and tax rates, from 0 to 100.
  // discountPercent: z.number().min(0).max(100).default(0),
  // taxPercent: z.number().min(0).max(100).default(0),

  discountType: z.enum(["percent", "fixed"]).default("percent"),

  discountValue: z.number().min(0).default(0),

  taxType: z.enum(["percent", "fixed"]).default("percent"),

  taxValue: z.number().min(0).default(0),
}).superRefine((data, ctx) => {
  if (data.discountType === "percent" && data.discountValue > 100) {
    ctx.addIssue({
      code: "custom",
      path: ["discountValue"],
      message: "Discount cannot exceed 100%.",
    });
  }

  if (data.taxType === "percent" && data.taxValue > 100) {
    ctx.addIssue({
      code: "custom",
      path: ["taxValue"],
      message: "Tax cannot exceed 100%.",
    });
  }
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;