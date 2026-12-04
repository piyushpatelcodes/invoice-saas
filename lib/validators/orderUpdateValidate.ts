
import { z } from "zod";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
} from "@/constants";

const orderStatusSchema = z.string().refine(
  (value) =>
    Object.values(ORDER_STATUSES).includes(value as never),
  "Invalid order status"
);

const paymentStatusSchema = z.string().refine(
  (value) =>
    Object.values(PAYMENT_STATUSES).includes(value as never),
  "Invalid payment status"
);

const objectIdSchema = z.string().regex(
  /^[a-f\d]{24}$/i,
  "Invalid product ID"
);

const quantitySchema = z.number()
  .int()
  .min(1)
  .max(10000);

export const updateOrderSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_status"),
    status: orderStatusSchema,
  }).strict(),

  z.object({
    action: z.literal("update_payment"),
    paymentStatus: paymentStatusSchema,
  }).strict(),

  z.object({
    action: z.literal("add_items"),
    items: z.array(
      z.object({
        productId: objectIdSchema,
        quantity: quantitySchema,
      }).strict()
    ).min(1).max(100),
  }).strict(),

  z.object({
    action: z.literal("remove_items"),
    productIds: z.array(objectIdSchema).min(1).max(100),
  }).strict(),

  z.object({
    action: z.literal("update_quantity"),
    productId: objectIdSchema,
    quantity: quantitySchema,
  }).strict(),
]);

export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
