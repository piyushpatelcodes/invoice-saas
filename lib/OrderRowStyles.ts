import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/constants";

type OrderStyleInput = {
  status: string;
  paymentStatus: string;
};

export function getOrderHighlightClass(
  order: OrderStyleInput,
  enabled: boolean
) {
  if (!enabled) return "";

  if (
    order.status === ORDER_STATUSES.COMPLETED &&
    order.paymentStatus === PAYMENT_STATUSES.PAID
  ) {
    return "bg-linear-to-r from-black/15 to-emerald-600/50";
  }

  if (
    order.status === ORDER_STATUSES.PENDING   ) {
    return "bg-linear-to-r from-black/15 to-yellow-500/40";
  }

  if (order.status === ORDER_STATUSES.CANCELLED) {
    return "bg-linear-to-r from-black/15 to-red-500/40";
  }

  return "";
}