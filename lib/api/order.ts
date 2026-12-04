
import { z } from "zod";
import type { UpdateOrderInput } from "@/lib/validators/orderUpdateValidate";

// Response schema
const updateOrderResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.unknown(),
});

export type UpdateOrderResponse = z.infer<
  typeof updateOrderResponseSchema
>;

export async function updateOrder(
  orderId: string,
  payload: UpdateOrderInput
): Promise<UpdateOrderResponse> {

  if (!/^[a-f\d]{24}$/i.test(orderId)) {
    throw new Error("Invalid order ID.");
  }

  const response = await fetch(`/api/orders/${orderId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage =
      typeof body === "object" &&
      body !== null &&
      "message" in body &&
      typeof body.message === "string"
        ? body.message
        : "Failed to update order.";

    throw new Error(errorMessage);
  }

  return updateOrderResponseSchema.parse(body);
}
