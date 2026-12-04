import mongoose, { Types } from "mongoose";

import { InventoryItem } from "@/models/InventoryItem";
import { Purchase } from "@/models/Purchase";
import type { CreatePurchaseInput } from "@/lib/validators/PurchaseValidate";

export class PurchaseServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "PurchaseServiceError";
  }
}

export async function createPurchase(
  shopId: Types.ObjectId,
  userId: Types.ObjectId,
  input: CreatePurchaseInput
) {
  // Normalize names for duplicate detection within this request.
  const normalizedNames = input.items.map((item) =>
    item.name.trim().toLocaleLowerCase("en")
  );

  if (new Set(normalizedNames).size !== normalizedNames.length) {
    throw new PurchaseServiceError(
      "Duplicate item names are not allowed in one purchase",
      400
    );
  }

  // Calculate currency amounts in integer paise to avoid
  // ordinary floating-point arithmetic for INR totals.
  const toPaise = (amount: number) => Math.round(amount * 100);

  const calculatedItems = input.items.map((item) => {
    const unitCostPaise = toPaise(item.unitCost);
    const totalCostPaise = Math.round(
      item.quantity * unitCostPaise
    );

    if (
      !Number.isSafeInteger(unitCostPaise) ||
      !Number.isSafeInteger(totalCostPaise)
    ) {
      throw new PurchaseServiceError(
        "Purchase amount is too large",
        400
      );
    }
   if (
  item.totalItemCost !== undefined &&
  toPaise(item.totalItemCost) !== totalCostPaise
) {
  throw new PurchaseServiceError(
    `Invalid totalItemCost for item "${item.name}".`,
    400
  );
}

    return {
      ...item,
      totalCost: totalCostPaise / 100,
    };
  });

  const totalAmountPaise = calculatedItems.reduce(
    (sum, item) => sum + toPaise(item.totalCost),
    0
  );

  if (!Number.isSafeInteger(totalAmountPaise)) {
    throw new PurchaseServiceError(
      "Purchase total is too large",
      400
    );
  }
   if (
  input.totalAmount !== undefined &&
  toPaise(input.totalAmount) !== totalAmountPaise
) {
  throw new PurchaseServiceError(
    "Invalid totalAmount.",
    400
  );
}

  const session = await mongoose.startSession();

  try {
    let createdPurchaseId: Types.ObjectId | undefined;

    await session.withTransaction(async () => {
      const purchaseItems = [];

      // Deliberately sequential: parallel operations on the same
      // MongoDB transaction session are not supported by Mongoose.
      for (const item of calculatedItems) {
        // This lookup uses the exact trimmed name. See the
        // case-insensitive matching note below.
        let inventoryItem = await InventoryItem.findOne({
          shopId,
          name: item.name,
        }).session(session);

        if (inventoryItem) {
          if (inventoryItem.unit !== item.unit) {
            throw new PurchaseServiceError(
              `"${item.name}" already exists with unit "${inventoryItem.unit}".`,
              409
            );
          }

          if (!inventoryItem.isActive) {
            throw new PurchaseServiceError(
              `"${item.name}" is inactive. Reactivate it before purchasing.`,
              409
            );
          }

          inventoryItem.currentStock += item.quantity;

          await inventoryItem.save({ session });
        } else {
          // The unique index on { shopId, name } protects against
          // duplicate inventory items for a shop.
          const [createdItem] = await InventoryItem.create(
            [
              {
                shopId,
                name: item.name,
                unit: item.unit,
                currentStock: item.quantity,
                minimumStock: 0,
                isActive: true,
              },
            ],
            { session }
          );

          inventoryItem = createdItem;
        }

        // Preserve a snapshot of the item's details at purchase time.
        purchaseItems.push({
          inventoryItemId: inventoryItem._id,
          itemName: item.name,
          quantity: item.quantity,
          unit: item.unit,
          unitCost: item.unitCost,
          totalCost: item.totalCost,
        });
      }

      const [purchase] = await Purchase.create(
        [
          {
            shopId,
            items: purchaseItems,
            totalAmount: totalAmountPaise / 100,
            purchasedAt: input.purchasedAt ?? new Date(),
            note: input.note,
            createdBy: userId,
          },
        ],
        { session }
      );

      createdPurchaseId = purchase._id;
    });

    if (!createdPurchaseId) {
      throw new Error("Purchase transaction completed without a purchase");
    }

    // Read the committed document after the transaction.
    // No need to populate InventoryItem here: purchase item
    // snapshots are intentionally preserved.
    const purchase = await Purchase.findOne({
      _id: createdPurchaseId,
      shopId,
    }).lean();

    if (!purchase) {
      throw new Error("Created purchase could not be retrieved");
    }

    return purchase;
  } finally {
    await session.endSession();
  }
}