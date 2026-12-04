import { z } from "zod";

const categorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).optional(),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
}).strict();

export const productInputSchema = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).optional(),
  category: categorySchema,
  sellingPrice: z.number().finite().min(0),
  imageUrl: z.string().trim().url().optional(),
  isAvailable: z.boolean().default(true),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
}).strict();

export const bulkCreateProductsSchema = z.object({
  products: z.array(productInputSchema).min(1).max(500),
}).strict().superRefine(({ products }, ctx) => {
  // Catch duplicates within the same request before hitting MongoDB.
  const seen = new Set<string>();

  products.forEach((product, index) => {
    const key = product.name.trim().toLowerCase();

    if (seen.has(key)) {
      ctx.addIssue({
        code: "custom",
        path: ["products", index, "name"],
        message: `Duplicate product name in request: ${product.name}`,
      });
    }

    seen.add(key);
  });
});

export type ProductInput = z.infer<typeof productInputSchema>;
export type BulkCreateProductsInput = z.infer<
  typeof bulkCreateProductsSchema
>;