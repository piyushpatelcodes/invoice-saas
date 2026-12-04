
import { Product } from "@/models/Products";
import type { ProductInput } from "@/lib/validators/ProductValidate";
import { Types } from "mongoose";

type BulkCreateResult = {
  insertedCount: number;
  skippedNames: string[];
};

export async function bulkCreateProducts(
  shopId: Types.ObjectId,
  products: ProductInput[]
): Promise<BulkCreateResult> {
  const names = products.map((product) => product.name);

  const existing = await Product.find(
    {
      shopId,
      name: { $in: names },
    },
    { name: 1 }
  ).lean();

  const existingNames = new Set(
    existing.map((product) => product.name)
  );

  const skippedNames = products
    .filter((product) => existingNames.has(product.name))
    .map((product) => product.name);

  const newProducts = products
    .filter((product) => !existingNames.has(product.name))
    .map((product) => ({
      ...product,
      shopId,
    }));

  if (newProducts.length === 0) {
    return { insertedCount: 0, skippedNames };
  }

  try {
    const inserted = await Product.insertMany(newProducts, {
      ordered: false,
    });

    return {
      insertedCount: inserted.length,
      skippedNames,
    };
  } catch (error: unknown) {
    // An unordered bulk insert can partially succeed.
    // Preserve the actual successful insert count.
    const bulkError = error as {
      insertedDocs?: unknown[];
      writeErrors?: Array<{
        code?: number;
        err?: { code?: number };
        index?: number;
      }>;
    };

    const writeErrors = bulkError.writeErrors ?? [];

    // Handle only duplicate-key failures here. Other database
    // errors must be surfaced rather than reported as duplicates.
    const onlyDuplicates =
      writeErrors.length > 0 &&
      writeErrors.every(
        (writeError) =>
          (writeError.code ?? writeError.err?.code) === 11000
      );

    if (!onlyDuplicates) {
      throw error;
    }

    for (const writeError of writeErrors) {
      const index = writeError.index;

      if (index !== undefined && newProducts[index]) {
        skippedNames.push(newProducts[index].name);
      }
    }

    return {
      insertedCount: bulkError.insertedDocs?.length ?? 0,
      skippedNames: [...new Set(skippedNames)],
    };
  }
}