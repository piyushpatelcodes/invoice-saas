import { Role, ROLES } from "./roles";
import { connectDB } from "@/lib/db";
import { requireAuth } from "./require-auth";

export const PERMISSIONS = {
  SALES_READ: "sales:read",
  SALES_CREATE: "sales:create",
  SALES_UPDATE: "sales:update",
  SALES_DELETE: "sales:delete",

  INVENTORY_READ: "inventory:read",
  INVENTORY_CREATE: "inventory:create",
  INVENTORY_UPDATE: "inventory:update",
  INVENTORY_DELETE: "inventory:delete",

  PRODUCTS_CREATE: "products:create",
  PRODUCTS_READ: "products:read",
  PRODUCTS_UPDATE: "products:update",
  PRODUCTS_DELETE: "products:delete",

  EXPENSES_READ: "expenses:read",
  EXPENSES_CREATE: "expenses:create",
  EXPENSES_UPDATE: "expenses:update",
  EXPENSES_DELETE: "expenses:delete",

  ORDERS_READ: "orders:read",
  ORDERS_CREATE: "orders:create",
  ORDERS_UPDATE: "orders:update",
  ORDERS_DELETE: "orders:delete",

  MEMBERS_READ: "members:read",
  MEMBERS_CREATE: "members:create",
  MEMBERS_UPDATE: "members:update",
  MEMBERS_DELETE: "members:delete",
} as const;

export type Permission =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];


  export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  superadmin: Object.values(PERMISSIONS),

  admin: Object.values(PERMISSIONS),

  staff: [
    PERMISSIONS.SALES_READ,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.EXPENSES_READ,
    PERMISSIONS.ORDERS_READ,
  ],

  guest: [
    PERMISSIONS.SALES_READ,
    PERMISSIONS.INVENTORY_READ, 
    PERMISSIONS.ORDERS_READ,
  ],
};

export function hasPermission(
  permissions: string[],
  required: Permission
) {
  return permissions.includes(required);
}

export function requirePermission(
  permissions: string[],
  permission: Permission
) {
  if (!hasPermission(permissions, permission)) {
    throw new Error("FORBIDDEN");
  }
}



export async function requireShopPermission(
  shopId: string,
  permission: Permission
) {
  if (!shopId || !permission) {
    throw new Error("Invalid Input");
  }
  const user = await requireAuth();

  /*
   * Superadmin bypasses shop membership checks.
   */
  if (user.membership.role === ROLES.SUPERADMIN) {
    return {
      user,
      membership: null,
    };
  }

  const membership = user.membership

  if (!membership || (membership.shopId.toString() !== shopId)) {
    throw new Error("FORBIDDEN");
  }

  if (
    !membership.permissions.includes(
      permission
    )
  ) {
    throw new Error("FORBIDDEN");
  }

  return {
    user,
    membership,
  };
}
