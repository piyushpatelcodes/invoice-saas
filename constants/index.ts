export const navItems = [
  {
    label: "Overview",
    href: "/dashboard",
  },
  {
    label: "Profits",
    href: "/dashboard/profits",
  },
  {
    label: "Orders",
    href: "/dashboard/orders",
  },
  {
    label: "Inventory",
    href: "/dashboard/inventory",
  },
  {
    label: "Customers",
    href: "/dashboard/customers",
  },
  {
    label: "Reports",
    href: "/dashboard/reports",
  },
] as const;


export const priceOptions = [
  "All prices",
  "Under ₹500",
  "₹500 - ₹1,000",
  "₹1,000 - ₹5,000",
  "Above ₹5,000",
];

export const statusOptions = [
  "All Status",
  "Paid",
  "Pending",
];

export const PAYMENT_METHODS = {
  CASH: "cash",
  UPI: "upi",
  CARD: "card",
  OTHER: "other",
} as const;

export type PaymentMethod =
  (typeof PAYMENT_METHODS)[keyof typeof PAYMENT_METHODS];

export const PAYMENT_STATUSES = {
  PENDING: "pending",
  PAID: "paid",
  REFUNDED: "refunded",
  FAILED: "failed",
} as const;

export type PaymentStatus =
  (typeof PAYMENT_STATUSES)[keyof typeof PAYMENT_STATUSES];

export const ORDER_STATUSES = {
  PENDING: "pending",
  // ACCEPTED: "accepted",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const;

export type OrderStatus =
  (typeof ORDER_STATUSES)[keyof typeof ORDER_STATUSES];

export const MEASUREMENT_UNITS = {
  PIECE: "piece",
  KG: "kg",
  G: "g",
  LITRE: "litre",
  ML: "ml",
} as const;

export type InventoryUnit =
  (typeof MEASUREMENT_UNITS)[keyof typeof MEASUREMENT_UNITS];

export const DEMO_MODE_KEY = "demoMode";
export const HIGHLIGHT_DIFFERENCES_KEY = "highlight_differences";

// export const AUTH_COOKIE_NAME = "invoicesaas_access_token";


// backend constants
// --------------------------------------------------
// Status transition validation
// Adjust these rules to your business workflow.
// --------------------------------------------------

export const ORDER_TRANSITIONS: Record<string, string[]> = {
  [ORDER_STATUSES.PENDING]: [
    // ORDER_STATUSES.ACCEPTED,
    ORDER_STATUSES.COMPLETED,
    ORDER_STATUSES.CANCELLED,
  ],

  // [ORDER_STATUSES.ACCEPTED]: [
  //   ORDER_STATUSES.COMPLETED,
  //   ORDER_STATUSES.CANCELLED,
  // ],

  [ORDER_STATUSES.COMPLETED]: [],
  [ORDER_STATUSES.CANCELLED]: [],
};

export const PAYMENT_TRANSITIONS: Record<string, string[]> = {
  [PAYMENT_STATUSES.PENDING]: [
    PAYMENT_STATUSES.PAID,
    PAYMENT_STATUSES.FAILED,
  ],

  [PAYMENT_STATUSES.PAID]: [
    PAYMENT_STATUSES.REFUNDED,
  ],

  [PAYMENT_STATUSES.FAILED]: [
    PAYMENT_STATUSES.PENDING,
  ],

  [PAYMENT_STATUSES.REFUNDED]: [],
};

export function canTransition(
  current: string,
  next: string,
  transitions: Record<string, string[]>
) {
  if (current === next) return false;

  return transitions[current]?.includes(next) ?? false;
}