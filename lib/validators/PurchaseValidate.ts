import { z } from "zod";
import { MEASUREMENT_UNITS } from "@/constants";

const measurementUnits = Object.values(MEASUREMENT_UNITS) as [
  string,
  ...string[],
];

export const createPurchaseSchema = z
  .object({
    items: z
      .array(
        z.object({
          name: z.string().trim().min(1).max(120),
          unit: z.enum(measurementUnits),
          quantity: z.number().finite().positive(),
          unitCost: z.number().finite().min(0),
          totalItemCost: z.number().finite().min(0).optional(),
        })
      )
      .min(1)
      .max(100),

    purchasedAt: z.coerce.date().optional(),

    totalAmount: z.number().finite().min(0).optional(),

    note: z.string().trim().max(1000).optional(),
  })
  .strict();

export type CreatePurchaseInput = z.infer<
  typeof createPurchaseSchema
>;