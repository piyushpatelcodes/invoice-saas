"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiCalendar,
  FiCheckCircle,
  FiChevronDown,
  FiChevronRight,
  FiClock,
  FiCreditCard,
  FiPackage,
  FiTrash2,
  FiX,
  FiXCircle,
} from "react-icons/fi";
import ReceiptDemo from "./ReceiptDemo";
import { ReceiptPrinterStage } from "./ReciptPrinter";
import { canTransition, ORDER_STATUSES, ORDER_TRANSITIONS, OrderStatus, PAYMENT_STATUSES, PAYMENT_TRANSITIONS, PaymentMethod, PaymentStatus } from "@/constants";
import { StatusDropdown } from "./ui/StatusDropdown";
import { getOrderHighlightClass } from "@/lib/OrderRowStyles";
import { usePreferences } from "@/lib/PreferencesContext";
import { updateOrder } from "@/lib/api/order";
import { toast } from "@yusufceng1z/ding-react";
import { FaNoteSticky } from "react-icons/fa6";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type OrderItem = {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type Order = {
  _id: string;
  customer:{
    name:string;
    phone?:string;
  }
  items: OrderItem[];
  amount: number;
  notes?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
  createdBy: string;
  orderNumber: number;
  tax:number;
  discount:number;
  subtotal:number; // before tax & discount
  total:number; // after tax & discount
};

/* -------------------------------------------------------------------------- */
/* Mock Data                                                                  */
/* -------------------------------------------------------------------------- */

// const orders: Order[] = [
//   {
//     id: "ORD-1001",
//     customerName: "Rahul Sharma",
//     items: [
//       {
//         productId: "1",
//         name: "Paneer Tikka Roll",
//         quantity: 2,
//         price: 120,
//       },
//       {
//         productId: "2",
//         name: "Masala Fries",
//         quantity: 1,
//         price: 80,
//       },
//       {
//         productId: "3",
//         name: "Cold Coffee",
//         quantity: 2,
//         price: 90,
//       },
//     ],
//     amount: 500,
//     payment: "Paid",
//     status: "Completed",
//     date: "Sep 02, 2026 • 02:15 PM",
//   },

//   {
//     id: "ORD-1002",
//     customerName: "Priya Verma",
//     items: [
//       {
//         id: "4",
//         name: "Veg Cheese Burger",
//         quantity: 1,
//         price: 150,
//       },
//       {
//         id: "5",
//         name: "Peri Peri Fries",
//         quantity: 1,
//         price: 100,
//       },
//     ],
//     amount: 250,
//     payment: "Paid",
//     status: "Preparing",
//     date: "Sep 02, 2026 • 01:48 PM",
//   },

//   {
//     id: "ORD-1003",
//     customerName: "Amit Singh",
//     items: [
//       {
//         id: "6",
//         name: "Chicken Cheese Burger",
//         quantity: 2,
//         price: 180,
//       },
//       {
//         id: "7",
//         name: "Chicken Momos",
//         quantity: 1,
//         price: 140,
//       },
//       {
//         id: "8",
//         name: "Lemon Soda",
//         quantity: 2,
//         price: 60,
//       },
//     ],
//     amount: 620,
//     payment: "Pending",
//     status: "Ready",
//     date: "Sep 02, 2026 • 01:20 PM",
//   },

//   {
//     id: "ORD-1004",
//     customerName: "Neha Patel",
//     items: [
//       {
//         id: "9",
//         name: "Aloo Tikki Burger",
//         quantity: 1,
//         price: 100,
//       },
//       {
//         id: "10",
//         name: "Masala Chai",
//         quantity: 2,
//         price: 40,
//       },
//     ],
//     amount: 180,
//     payment: "Paid",
//     status: "Completed",
//     date: "Sep 02, 2026 • 12:55 PM",
//   },

//   {
//     id: "ORD-1005",
//     customerName: "Vikas Gupta",
//     items: [
//       {
//         id: "11",
//         name: "Paneer Momos",
//         quantity: 2,
//         price: 120,
//       },
//       {
//         id: "12",
//         name: "Veg Spring Roll",
//         quantity: 1,
//         price: 90,
//       },
//       {
//         id: "13",
//         name: "Mango Lassi",
//         quantity: 1,
//         price: 80,
//       },
//     ],
//     amount: 410,
//     payment: "Failed",
//     status: "Cancelled",
//     date: "Sep 02, 2026 • 12:32 PM",
//   },
// ];

/* -------------------------------------------------------------------------- */
/* Table Header                                                               */
/* -------------------------------------------------------------------------- */

function TableHeader({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "center" | "right";
}) {
  const alignment = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  };

  return (
    <th
      className={`px-5 py-3.5 text-[11px]
        font-semibold uppercase tracking-wider border-r border-gray-100/10 
        text-slate-500 ${alignment[align]}`}
    >
      {children}
    </th>
  );
}

/* -------------------------------------------------------------------------- */
/* Order Cell                                                                 */
/* -------------------------------------------------------------------------- */

function OrderCell({ order }: { order: Order }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        className="flex h-9 w-9 shrink-0 items-center
          justify-center rounded-lg border
          border-white/[0.06] bg-white/[0.035]
          text-slate-500"
      >
        <FiPackage size={15} />
      </div>

      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-100"># {order.orderNumber}</p>

        <p className="mt-0.5 text-xs text-slate-500">{order?.customer?.name}</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Items Cell                                                                 */
/* -------------------------------------------------------------------------- */

function ItemsCell({ items }: { items: OrderItem[] }) {
  const totalItems = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="min-w-[100px] w-auto max-w-[340px]">
      <div className="space-y-0.5">
        {items.map((item) => (
          <p key={item.productId} className="text-xs leading-5 text-slate-400">
            <span className="font-medium text-slate-300">{item.quantity}×</span>{" "}
            {item.productName}
          </p>
        ))}
      </div>

      <p className="mt-1 text-[10px] text-slate-600">{totalItems} items</p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Amount Cell                                                                */
/* -------------------------------------------------------------------------- */

function AmountCell({ amount }: { amount: number }) {
  return (
    <span className="text-sm font-semibold tabular-nums text-slate-100">
      ₹{amount.toFixed(2)}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Payment Badge                                                              */
/* -------------------------------------------------------------------------- */

function PaymentBadge({ payment }: { payment: PaymentStatus }) {
  const config: Record<
    PaymentStatus,
    {
      icon: React.ReactNode;
      className: string;
    }
  > = {
    paid: {
      icon: <FiCheckCircle className="size-3" />,
      className: "border-emerald-400/15 bg-emerald-400/[0.08] text-emerald-400",
    },

    pending: {
      icon: <FiClock className="size-3" />,
      className: "border-amber-400/15 bg-amber-400/[0.08] text-amber-400",
    },

    failed: {
      icon: <FiXCircle className="size-3" />,
      className: "border-red-400/15 bg-red-400/[0.08] text-red-400",
    },

    refunded: {
      icon: <FiXCircle className="size-3" />,
      className: "border-red-400/15 bg-purple-400/[0.08] text-purple-400",
    },
  };

  const { icon, className } = config[payment];

  return (
    <span
      className={`inline-flex shrink-0 items-center
        gap-1.5 rounded-full border px-2.5 py-1 capitalize
        text-[10px] font-medium ${className}`}
    >
      {icon}
      {payment}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Order Status Badge                                                         */
/* -------------------------------------------------------------------------- */

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config: Record<OrderStatus, string> = {
    completed: "border-emerald-400/15 bg-emerald-400/[0.08] text-emerald-400",

    pending: "border-yellow-400/15 bg-yellow-400/[0.08] text-yellow-400",

    // accepted: "border-violet-400/15 bg-violet-400/[0.08] text-violet-400",

    cancelled: "border-red-400/15 bg-red-400/[0.08] text-red-400",
  };

  return (
   <span
      className={`inline-flex shrink-0 items-center
        gap-1.5 rounded-full border px-2.5 py-1 capitalize
        text-[10px] font-medium ${config[status]}`}
    >
      order {status}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Date Cell                                                                  */
/* -------------------------------------------------------------------------- */

function DateCell({ value }: { value: string }) {
  return (
    <div className="flex items-center gap-2 whitespace-nowrap text-xs text-slate-500">
      <FiClock size={13} className="text-slate-600" />
      {value}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mobile Order Item                                                          */
/* -------------------------------------------------------------------------- */

function MobileOrderItem({
  order,
  onSelect,
  index,
  isExpanded,
  setIsExpanded,

}: {
  order: Order;
  onSelect: (order: Order) => void;
  index:number;
   isExpanded: boolean;
  setIsExpanded: (expanded: boolean) => void;
}) {
  console.log("🚀 ~ MobileOrderItem ~ order:", order)
const [statusModal, setStatusModal] = useState<{
  type: "order" | "payment";
  id: string;
  value: OrderStatus | PaymentStatus;
} | null>(null);

const [orderStatus, setOrderStatus] = useState(order.status);
const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus);


const [swipeX, setSwipeX] = useState(0);
const touchStartX = useRef(0);
const touchStartY = useRef(0);
const swipeDirection = useRef<"order" | "payment" | null>(null);

const handleTouchStart = (e: React.TouchEvent) => {
  touchStartX.current = e.touches[0].clientX;
  touchStartY.current = e.touches[0].clientY;
  swipeDirection.current = null;
};

const handleTouchMove = (e: React.TouchEvent) => {
  const diffX = e.touches[0].clientX - touchStartX.current;
  const diffY = e.touches[0].clientY - touchStartY.current;

  if (Math.abs(diffY) > Math.abs(diffX)) return;

  const distance = Math.max(-110, Math.min(110, diffX));

  setSwipeX(distance);
  swipeDirection.current =
    distance > 0 ? "order" : distance < 0 ? "payment" : null;
};

const handleTouchEnd = () => {
  const direction = swipeDirection.current;

  if (Math.abs(swipeX) >= 90 && direction) {
    setStatusModal({
      type: direction,
      id: order._id,
      value: direction === "order" ? ORDER_STATUSES.COMPLETED : PAYMENT_STATUSES.PAID,
    });
  }

  setSwipeX(0);
  swipeDirection.current = null;
};



  const handleStatusConfirm = async () => {
  if (!statusModal) return;

  const currentStatus =
    statusModal.type === "order"
      ? orderStatus as OrderStatus
      : paymentStatus as PaymentStatus;

        if (currentStatus === statusModal.value) {
    setStatusModal(null);
   return toast.info(
  `${statusModal.type.toUpperCase()} status already  ${currentStatus.toUpperCase()}.`
);
  }

  const isValid =
    statusModal.type === "order"
      ? canTransition(
          currentStatus as OrderStatus,
          statusModal.value as OrderStatus,
          ORDER_TRANSITIONS
        )
      : canTransition(
          currentStatus as PaymentStatus,
          statusModal.value as PaymentStatus,
          PAYMENT_TRANSITIONS
        );


  if (!isValid) {
    // console.error("Invalid status transition");
   return toast.error(
  `Cannot update ${statusModal.type.toUpperCase()} status from "${currentStatus.toUpperCase()}" to "${statusModal.value.toUpperCase()}".`
);
  }


  try {
    await toast.promise(
      updateOrder(
        statusModal.id,
        statusModal.type === "order"
          ? {
              action: "update_status",
              status: statusModal.value,
            }
          : {
              action: "update_payment",
              paymentStatus: statusModal.value,
            }
      ),
      {
        loading: "Updating status...",
        success: "Status updated successfully!",
        error: "Failed to update status.",
      }
    );
      if (statusModal.type === "order") {
      setOrderStatus(statusModal.value as OrderStatus);
    } else {
      setPaymentStatus(statusModal.value as PaymentStatus);
    }
    setStatusModal(null);
  } catch (error) {
    console.error("Status update failed:", error);
  }
};



  const totalItems = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

return (
  <div className="relative overflow-hidden border-b border-white/[0.1]">

  {/* Swipe indicators */}
  <div className="absolute inset-0 flex items-center justify-between px-5 text-white  bg-linear-to-r from-blue-700 via-black to-emerald-500">
    <span className="text-[10px] font-semibold  ">
      <FiPackage size={16} />
      Order status
    </span>

    <span className="text-[10px] font-semibold">
      Payment status
      <FiCreditCard size={16} />
    </span>
  </div>
  <article
  onTouchStart={handleTouchStart}
    onTouchMove={handleTouchMove}
    onTouchEnd={handleTouchEnd}
    style={{
      transform: `translateX(${swipeX}px)`,
      transition: swipeX === 0 ? "transform 200ms ease-out" : "none",
      touchAction: "pan-y",
    }}
 className={`
  relative group px-3 py-3
  transition-colors duration-200
  ${index % 2 === 0 ? "bg-[#111318]" : "bg-[#171a20]"}
    hover:bg-gray-600
  active:bg-gray-600
  
`}
  >
    {/* Main clickable row */}
  <button
  type="button"
  onClick={() => setIsExpanded(!isExpanded)}
  aria-expanded={isExpanded}
  className="
    group flex w-full min-w-0 items-center gap-3
    rounded-xl  py-3 text-left
    transition-colors duration-200
    hover:bg-white/[0.035]
    active:bg-white/[0.06]
    focus-visible:outline-none
    focus-visible:ring-2 focus-visible:ring-blue-400/50
  "
>
  {/* 1. Order icon */}
  <div
    className="
      flex size-10 shrink-0 items-center justify-center
      rounded-xl bg-blue-500/10 text-blue-400
      transition-colors
      group-hover:bg-blue-500/[0.16]
    "
  >
    <FiPackage size={19} />
  </div>

  {/* 2. Order information */}
  <div className="min-w-0 flex-1">
    {/* Order ID */}
    <div className="flex min-w-0 items-center gap-2">
      <span className="text-[13px] font-bold tracking-tight text-slate-100">
        #{order.orderNumber}
      </span>

      <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-medium text-slate-400">
        {orderStatus.toUpperCase()}
      </span>
    </div>

    {/* Customer */}
    <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
      <span className="text-xs font-medium text-slate-200">
        {order.customer?.name || "Guest customer"}
      </span>

      {order.customer?.phone && (
        <span className="text-[10px] tabular-nums text-slate-500">
          {order.customer.phone}
        </span>
      )}
    </div>

    {/* Date and time */}
    <time
      dateTime={order.createdAt}
      className="mt-1 flex items-center gap-1 text-[10px] tabular-nums text-slate-500"
    >
      <FiCalendar size={10} className="shrink-0" />
      {new Date(order.createdAt).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })}
    </time>

    {/* Payment and order status */}
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <div className="flex items-center gap-1.5">
        <span className="text-[9px] font-medium uppercase tracking-wide text-slate-500">
          Payment
        </span>
        <PaymentBadge payment={paymentStatus} />
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-[9px] font-medium uppercase tracking-wide text-slate-500">
          Order
        </span>
        <OrderStatusBadge status={orderStatus} />
      </div>
    </div>
  </div>

  {/* 3. Price and expand */}
  <div className="flex shrink-0 flex-col items-end justify-center gap-2">
    <span className="whitespace-nowrap text-[14px] font-bold tabular-nums tracking-tight text-white">
      ₹{order.total.toFixed(2)}
    </span>

    <div
      className={`
        flex size-6 items-center justify-center rounded-lg
        bg-white/[0.04] text-slate-500
        transition-all duration-200
        group-hover:bg-blue-500/10 group-hover:text-blue-400
        ${isExpanded ? "rotate-180 text-blue-400" : ""}
      `}
    >
      <FiChevronDown size={14} />
    </div>
  </div>
</button>

    {/* Smooth expandable section */}
    <div
      className={`
        grid transition-[grid-template-rows,opacity,margin-top]
        duration-300 ease-in-out
        ${
          isExpanded
            ? "mt-3 grid-rows-[1fr] opacity-100"
            : "mt-0 grid-rows-[0fr] opacity-0"
        }
      `}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          className={`
            ml-12 space-y-3
            transition-transform duration-300 ease-out
            ${
              isExpanded
                ? "translate-y-0"
                : "-translate-y-2"
            }
          `}
        >
{order.notes && (
  <div className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3">
    <p className="mb-1 text-xs font-semibold text-amber-700 flex gap-1">
      <FaNoteSticky/> Notes
    </p>
    <p className="whitespace-pre-wrap break-words text-xs text-gray-700">
      {order.notes}
    </p>
  </div>
)}
          {/* Purchased items */}
          <div className="
            rounded-lg border border-white/[0.05]
            bg-white/[0.025] px-2.5 py-2.5
          ">
            <div className="mb-2 flex items-center justify-between">
              <span className="
                text-[10px] font-semibold uppercase
                tracking-wider text-slate-400
              ">
                Purchased items
              </span>

              <span className="text-[10px] tabular-nums text-slate-500">
                {totalItems} units
              </span>
            </div>

            <div className="space-y-2">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex min-w-0 items-center justify-between gap-3"
                >
                  <p className="min-w-0 truncate text-[11px] text-slate-300">
                    <span className="mr-1 font-semibold text-blue-300">
                      {item.quantity}×
                    </span>
                    {item.productName}
                  </p>
                </div>
              ))}
            </div>
          </div>

          

<div className="grid grid-cols-2 gap-2.5 z-50">

  <StatusDropdown
    label="Order status"
    value={orderStatus}
    options={Object.values(ORDER_STATUSES)}
    onSelect={(value) =>
      setStatusModal({
        type: "order",
        id: order._id,
        value,
      })
    }
  />

  <StatusDropdown
    label="Payment status"
    value={paymentStatus}
    options={Object.values(PAYMENT_STATUSES)}
    onSelect={(value) =>
      setStatusModal({
        type: "payment",
        id: order._id,
        value,
      })
    }
  />

</div>



          {/* Sidebar details action */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onSelect(order)}
              className="
                flex items-center gap-1.5
                rounded-md px-2.5 py-1.5
                text-[10px] font-medium text-blue-400
                transition-colors duration-200
                hover:bg-blue-400/[0.08]
                hover:text-blue-300
                focus-visible:outline-none
                focus-visible:ring-1
                focus-visible:ring-blue-400/50
              "
            >
              View details
              <FiChevronRight size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  </article>
  
    {/* // confirmation screen */}
{statusModal && (
  <div className="
    fixed inset-0 z-50 flex items-center justify-center
    bg-black/70 p-4 backdrop-blur-[3px]
  ">
    <div className="
      w-full max-w-[340px] rounded-xl
      border border-white/[0.09]
      bg-[#17191f] p-4 shadow-2xl
    ">
      <div className="
        mb-4 flex size-9 items-center justify-center
        rounded-xl border border-blue-400/15
        bg-blue-400/[0.08] text-blue-400
      ">
        <FiAlertCircle size={17} />
      </div>

      <h3 className="text-[14px] font-semibold text-slate-100">
        Confirm {statusModal.type === "order" ? "order" : "payment"} status change
      </h3>

      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
        Are you sure you want to change the{" "}
        <span className="text-slate-200 underline uppercase">
          {statusModal.type === "order" ? "order" : "payment"}
        </span>{" "}
        status to{" "}
        <span className="font-semibold text-blue-400 uppercase">
          {statusModal.value}
        </span>
        ?
      </p>

      <div className="mt-5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setStatusModal(null)}
          className="
            rounded-lg border border-white/[0.08]
            px-3 py-2 text-[10px] font-medium
            text-slate-400 transition-colors
            hover:bg-white/[0.04] hover:text-white
          "
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleStatusConfirm}
          className="
            rounded-lg border border-blue-400/20
            bg-blue-500/[0.12] px-3 py-2
            text-[10px] font-semibold text-blue-300
            transition-colors hover:bg-blue-500/[0.2] cursor-pointer
          "
        >
          Confirm change
        </button>
      </div>
    </div>
  </div>
)}

</div>
);

}

/* -------------------------------------------------------------------------- */
/* Order Detail Drawer                                                        */
/* -------------------------------------------------------------------------- */

function OrderDetailDrawer({
  order,
  qrDataUrl,
  printerKey,
  printerStage,
  onPrinterStageChange,
  onClose,
}: {
  order: Order | null;
  qrDataUrl: string;
  printerKey: number;
  printerStage: ReceiptPrinterStage;
  onPrinterStageChange: (stage: ReceiptPrinterStage) => void;
  onClose: () => void;
}) {
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!order) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      document.body.style.overflow = previousOverflow;
    };
  }, [order, onClose]);

  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Overlay */}
      <button
        type="button"
        aria-label="Close order details"
        onClick={onClose}
        className="absolute inset-0 cursor-default
          bg-black/60 backdrop-blur-[2px]"
      />

      {/* Drawer */}
      <aside
        className="absolute right-0 top-0 flex h-full
          w-full max-w-md flex-col
          border-l border-white/[0.08]
          bg-[#0d0f14] shadow-2xl shadow-black/50"
      >
        {/* Header */}
        <div
          className="flex shrink-0 items-center
            justify-between border-b
            border-white/[0.07] px-5 py-4"
        >
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
              Order details
            </p>

            <h2 className="mt-1 text-base font-semibold text-white">
              {order.orderNumber}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-2 text-slate-500 cursor-pointer
              transition-colors hover:bg-white/6
              hover:text-slate-200"
          >
            <FiX size={19} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex min-h-full w-full items-start justify-center pt-2 sm:pt-4 top-0">
            <ReceiptDemo
              key={printerKey}
              stage={printerStage}
              onStageChange={onPrinterStageChange}
              receiptId={order?.orderNumber?.toString()}
              order={order}
              qrdata={qrDataUrl}
              autoPrint
            />
          </div>
          {/* Order Hero */}
          <div className="border-b border-white/[0.07] p-5">
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 shrink-0
                  items-center justify-center
                  rounded-xl border border-white/[0.07]
                  bg-white/[0.04] text-slate-400"
              >
                <FiPackage size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-slate-100">
                  {order?.customer?.name}
                </h3>

                <p className="mt-0.5 text-xs text-slate-500">{order.orderNumber}</p>
              </div>

              <OrderStatusBadge status={order.status} />
            </div>
          </div>

          {/* Stats */}
          <div
            className="grid grid-cols-2 gap-px
              border-b border-white/[0.07]
              bg-white/[0.07]"
          >
            <div className="bg-[#0d0f14] p-5">
              <p className="text-xs text-slate-500">Amount</p>

              <p className="mt-1 text-lg font-semibold text-slate-100">
                ₹{order.total.toFixed(2)}
              </p>
            </div>

            <div className="bg-[#0d0f14] p-5">
              <p className="text-xs text-slate-500">Payment</p>

              <div className="mt-2">
                <PaymentBadge payment={order.paymentStatus} />
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="p-5">
            <h3
              className="mb-3 text-[10px]
                font-semibold uppercase
                tracking-wider text-slate-500"
            >
              Purchased items
            </h3>

            <div className="overflow-hidden rounded-lg border border-white/[0.07]">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center
                    justify-between gap-4 border-b
                    border-white/5 px-4 py-3
                    last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-slate-200">{item.productName}</p>

                    <p className="mt-0.5 text-[11px] text-slate-600">
                      {item.quantity} × ₹{item.unitPrice.toFixed(2)}
                    </p>
                  </div>

                  <span className="shrink-0 text-sm font-medium tabular-nums text-slate-300">
                    ₹{(item.total).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Information */}
            <h3
              className="mb-3 mt-6 text-[10px]
                font-semibold uppercase
                tracking-wider text-slate-500"
            >
              Information
            </h3>

            <div className="overflow-hidden rounded-lg border border-white/[0.07]">
              <DetailRow label="Customer" value={order?.customer?.name} />

              <DetailRow label="Order ID" value={order.orderNumber} />

              <DetailRow
                label="Payment"
                value={<PaymentBadge payment={order.paymentStatus} />}
              />

              <DetailRow
                label="Status"
                value={<OrderStatusBadge status={order.status} />}
              />

              <DetailRow
                label="Date"
                value={new Date(order.createdAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })}
                icon={<FiClock size={13} className="text-slate-600" />}
              />

              <DetailRow label="Notes" value={order.notes} />
              <DetailRow label="Total" value={`₹${order.total.toFixed(2)}`} />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div
          className="flex shrink-0 gap-2
            border-t border-white/[0.07]
            bg-[#0d0f14] p-4"
        >
          <button
            type="button"
            onClick={() => setEditingOrder(order)}
            className="flex flex-1 items-center
              justify-center gap-2 rounded-lg
              border border-white/8
              bg-white/4 px-4 py-2.5
              text-sm font-medium text-slate-200
              transition-colors hover:bg-white/[0.07]"
          >
            <FiCheckCircle size={15} />
            Update Order
          </button>

          <button
            type="button"
            className="flex items-center
              justify-center gap-2 rounded-lg
              border border-red-400/10
              bg-red-400/6 px-4 py-2.5
              text-sm font-medium text-red-400
              transition-colors hover:bg-red-400/10"
          >
            <FiTrash2 size={15} />
          </button>
        </div>
      </aside>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Detail Row                                                                 */
/* -------------------------------------------------------------------------- */

function DetailRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div
    className={`flex min-h-12 items-center justify-between gap-4 border-b px-4 last:border-b-0 ${
  label === "Notes"
    ? "border-amber-200/20 bg-linear-to-r from-amber-500/50 via-orange-400/10 to-transparent"
    : "border-white/5"
}`}
    >
      <div className={`flex items-center gap-2 text-xs ${label === "Notes" ? "text-white" : "text-slate-500"}`}>
        {icon}
        {label}
      </div>

      <div className="text-right text-sm text-slate-300">{value}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Orders Table                                                               */
/* -------------------------------------------------------------------------- */

type OrdersTableProps = {
  data?: Order[];
  qrDataUrl?: string;
};

// data = orders,
export default function OrdersTable({
  data,
  qrDataUrl,
}: OrdersTableProps) {
  const { highlightDifferences } = usePreferences();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const [statusModal, setStatusModal] = useState<{
  type: "order" | "payment";
  id: string;
  value: OrderStatus | PaymentStatus;
} | null>(null);
  
  const [printerStage, setPrinterStage] =
  useState<ReceiptPrinterStage>("processing");
  const [printerKey, setPrinterKey] = useState(0);



  const handleOrderSelect = (order: Order) => {
    console.log("🚀 ~ OrdersTable ~ selectedOrder:", order)
    setSelectedOrder(order);
    setPrinterStage("processing");
    setPrinterKey((prev) => prev + 1);
  };

  const handleStatusConfirm = async () => {
  if (!statusModal) return;

  const order = data?.find(
    (item) => item._id === statusModal.id
  );

  if (!order) {
    console.error("Order not found");
    return;
  }

  const currentStatus =
    statusModal.type === "order"
      ? order.status as OrderStatus
      : order.paymentStatus as PaymentStatus;

  const isValid =
    statusModal.type === "order"
      ? canTransition(
          currentStatus as OrderStatus,
          statusModal.value as OrderStatus,
          ORDER_TRANSITIONS
        )
      : canTransition(
          currentStatus as PaymentStatus,
          statusModal.value as PaymentStatus,
          PAYMENT_TRANSITIONS
        );

  if (!isValid) {
    // console.error("Invalid status transition");
   return toast.error(
  `Cannot update ${statusModal.type.toUpperCase()} status from "${currentStatus.toUpperCase()}" to "${statusModal.value.toUpperCase()}".`
);
  }


  try {
    await toast.promise(
      updateOrder(
        statusModal.id,
        statusModal.type === "order"
          ? {
              action: "update_status",
              status: statusModal.value,
            }
          : {
              action: "update_payment",
              paymentStatus: statusModal.value,
            }
      ),
      {
        loading: "Updating status...",
        success: "Status updated successfully!",
        error: "Failed to update status.",
      }
    );
    setStatusModal(null);
  } catch (error) {
    console.error("Status update failed:", error);
  }
};

  return (
    <>
      <div
        className="w-full overflow-hidden rounded-xl
          border border-white/[0.07]
          
          shadow-2xl shadow-black/20 mb-38"
      >
        {/* Desktop */}
        <div className="hidden lg:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-250 border-collapse">
              <thead
                className="border-b border-white/[0.07]
                  bg-white/2.5"
              >
                <tr>
                  <TableHeader>Orders</TableHeader>

                  <TableHeader>Items</TableHeader>

                  <TableHeader align="right">Amount</TableHeader>

                  <TableHeader align="center">Payment Status</TableHeader>

                  <TableHeader align="center">Order Status</TableHeader>

                  <TableHeader>Date</TableHeader>
                  <TableHeader>Order Status </TableHeader>
                  <TableHeader>Payment Status</TableHeader>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {data && data?.map((order) => (
                  <tr
                    key={order.orderNumber}
                    tabIndex={0}
                    onClick={() => handleOrderSelect(order)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        handleOrderSelect(order);
                      }
                    }}
                    className={`group cursor-pointer
                      outline-none transition-colors
                      hover:bg-white/5
                      focus-visible:bg-white/4
${getOrderHighlightClass(order, highlightDifferences)}
                        even:bg-black/15  `}
                  >
                    <td className="px-5 py-4 border-r border-gray-100/10">
                      <OrderCell order={order} />
                    </td>

                    <td className="px-5 py-4 border-r border-gray-100/10">
                      <ItemsCell items={order.items} />
                    </td>

                    <td className="px-5 py-4 text-right  border-r border-gray-100/10">
                      <AmountCell amount={order.total} />
                    </td>

                    <td className="px-5 py-4 text-center  border-r border-gray-100/10">
                      <PaymentBadge payment={order.paymentStatus} />
                    </td>

                    <td className="px-5 py-4  text-center border-r border-gray-100/10">
                      <OrderStatusBadge status={order.status} />
                    </td>

                    <td className="px-5 py-4  border-r border-gray-100/10">
                      <DateCell value={new Date(order.createdAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })} />
                    </td>

                    <td className="px-5 py-4 border-r border-gray-100/10" onClick={(e) => e.stopPropagation()}>
                      <StatusDropdown
    // label="Payment status"
    value={order.status}
    options={Object.values(ORDER_STATUSES)}
    onSelect={(value) =>
      setStatusModal({
        type: "order",
        id: order._id,
        value,
      })
    }
  />
                    </td>
                    <td className="px-5 py-4 border-r border-gray-100/10" onClick={(e) => e.stopPropagation()}>
                      <StatusDropdown
    // label="Payment status"
    value={order.paymentStatus}
    options={Object.values(PAYMENT_STATUSES)}
    onSelect={(value) =>
      setStatusModal({
        type: "payment",
        id: order._id,
        value,
      })
    }
  />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        
    {/* // desktop confirmation screen */}
{statusModal && (
  <div className="
    fixed inset-0 z-50 flex items-center justify-center
    bg-black/70 p-4 backdrop-blur-[3px]
  ">
    <div className="
      w-full max-w-[340px] rounded-xl
      border border-white/[0.09]
      bg-[#17191f] p-4 shadow-2xl
    ">
      <div className="
        mb-4 flex size-9 items-center justify-center
        rounded-xl border border-blue-400/15
        bg-blue-400/[0.08] text-blue-400
      ">
        <FiAlertCircle size={17} />
      </div>

      <h3 className="text-[14px] font-semibold text-slate-100">
        Confirm {statusModal.type === "order" ? "order" : "payment"} status change
      </h3>

      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
        Are you sure you want to change the{" "}
        <span className="text-slate-200 underline uppercase">
          {statusModal.type === "order" ? "order" : "payment"}
        </span>{" "}
        status to{" "}
        <span className="font-semibold text-blue-400 uppercase">
          {statusModal.value}
        </span>
        ?
      </p>

      <div className="mt-5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setStatusModal(null)}
          className="
            rounded-lg border border-white/[0.08]
            px-3 py-2 text-[10px] font-medium
            text-slate-400 transition-colors
            hover:bg-white/[0.04] hover:text-white
          "
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleStatusConfirm}
          className="
            rounded-lg border border-blue-400/20
            bg-blue-500/[0.12] px-3 py-2
            text-[10px] font-semibold text-blue-300
            transition-colors hover:bg-blue-500/[0.2] cursor-pointer
          "
        >
          Confirm change
        </button>
      </div>
    </div>
  </div>
)}

        {/* Mobile */}
        <div className="lg:hidden">
          <div
            className="border-b border-white/[0.07]
              bg-white/2 px-3 py-3"
          >
            <p
              className="text-[10px] font-semibold
                uppercase tracking-[0.12em]
                text-slate-600"
            >
              All Orders
            </p>
          </div>

          <div className="divide-y divide-white/4">
            {data && data?.map((order,index) => (
              <MobileOrderItem
                key={order.orderNumber}
                order={order}
                index={index}
                onSelect={() => handleOrderSelect(order)}
                isExpanded={expandedOrderId === order.orderNumber}
    setIsExpanded={(expanded) =>
      setExpandedOrderId(expanded ? order.orderNumber : null)
    }
              />
            ))}
          </div>
        </div>
      </div>

      {/* Drawer */}
      <OrderDetailDrawer
        order={selectedOrder}
        printerStage={printerStage}
        printerKey={printerKey}
        qrDataUrl={qrDataUrl ?? ""}
        onPrinterStageChange={setPrinterStage}
        onClose={() => setSelectedOrder(null)}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

// export default function OrdersPage(qrDataUrl:string) {
//   return (
//     <main className="min-h-screen p-2 text-slate-100 sm:p-4 md:p-5">
//       <div className="mx-auto max-w-7xl">
//         <OrdersTable qrDataUrl={qrDataUrl}/>
//       </div>
//     </main>
//   );
// }
