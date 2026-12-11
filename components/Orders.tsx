/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import {
  IoCheckmarkCircle,
  IoTimeOutline,
  IoPersonCircleOutline,
} from "react-icons/io5";
import { OrderItemCard } from "./OrderItemCard";
import Filters, { FilterState } from "./Filters";
import { FiRefreshCw } from "react-icons/fi";

const demoOrders = [
  {
    id: "#ORD-1024",
    amount: 1250,
    status: "Paid",
  },
  {
    id: "#ORD-1023",
    amount: 850,
    status: "Pending",
  },
  {
    id: "#ORD-1022",
    amount: 2100,
    status: "Paid",
  },
  {
    id: "#ORD-1021",
    amount: 650,
    status: "Pending",
  },
  {
    id: "#ORD-1521",
    amount: 650,
    status: "Pending",
  },
  {
    id: "#ORD-5625",
    amount: 562,
    status: "Pending",
  },
  {
    id: "#ORD-4281",
    amount: 26581,
    status: "Pending",
  },
];

type OrderItem = {
  id: number;
  name: string;
  quantity: number;
  unitPrice: number;
  modifier?: string;
  soldToday: number;
  trend: number;
  category: "Popular" | "Best Seller" | "Trending";
};

const mockOrderItems: OrderItem[] = [
  {
    id: 1,
    name: "Double Chocolate Waffle",
    quantity: 2,
    unitPrice: 180,
    modifier: "Extra Chocolate",
    soldToday: 12,
    trend: 18.4,
    category: "Best Seller",
  },
  {
    id: 2,
    name: "Paneer Butter Masala",
    quantity: 3,
    unitPrice: 220,
    modifier: "Extra Butter",
    soldToday: 9,
    trend: 11.2,
    category: "Popular",
  },
  {
    id: 2,
    name: "Paneer Butter Masala",
    quantity: 3,
    unitPrice: 220,
    modifier: "Extra Butter",
    soldToday: 9,
    trend: 11.2,
    category: "Popular",
  },
  {
    id: 2,
    name: "Paneer Butter Masala",
    quantity: 3,
    unitPrice: 220,
    modifier: "Extra Butter",
    soldToday: 9,
    trend: 11.2,
    category: "Popular",
  },
  {
    id: 2,
    name: "Paneer Butter Masala",
    quantity: 3,
    unitPrice: 220,
    modifier: "Extra Butter",
    soldToday: 9,
    trend: 11.2,
    category: "Popular",
  },
  {
    id: 2,
    name: "Paneer Butter Masala",
    quantity: 3,
    unitPrice: 220,
    modifier: "Extra Butter",
    soldToday: 9,
    trend: 11.2,
    category: "Popular",
  },
  {
    id: 2,
    name: "Paneer Butter Masala",
    quantity: 3,
    unitPrice: 220,
    modifier: "Extra Butter",
    soldToday: 9,
    trend: 11.2,
    category: "Popular",
  },
];

type OrderFilter = "all" | "pending";

type ApiOrderItem = {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

type ApiOrder = {
  _id: string;
  orderNumber: number;
  items: ApiOrderItem[];
  customer?: {
    name?: string;
    phone?: string;
  };
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  orderedAt: string;
};

type Order = {
  id: string;
  amount: number;
  status: string;
  customerName: string;
  customerPhone?: string;
  orderedAt: string;
  items: OrderItem[];
};

export default function Orders({ isDemoMode }: { isDemoMode: boolean }) {
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("all");
  // const [selectedOrder, setSelectedOrder] = useState<string | null>(
  //   orders[0].id ?? null,
  // );


  const [appliedFilters, setAppliedFilters] = useState<FilterState>({
  price: "All prices",
  status: "All Status",
  dateFrom: "",
  dateTo: "",
  search: "",
});

const [liveOrders, setLiveOrders] = useState<ApiOrder[]>([]);
const [loading, setLoading] = useState(!isDemoMode);
const [error, setError] = useState<string | null>(null);

const [pagination, setPagination] = useState({
  currentPage: 1,
  totalPages: 1,
  totalOrders: 0,
  limit: 8,
});

const [refreshKey, setRefreshKey] = useState(0);

const handleRefresh = () => {
  setRefreshKey((prev) => prev + 1);
};

const [page, setPage] = useState(1);
const [debouncedSearch, setDebouncedSearch] = useState(
  appliedFilters.search
);

useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearch(appliedFilters.search);
    console.log("🚀 ~ Orders ~ debounced reset")
  }, 1000); // 500ms debounce

  return () => clearTimeout(timer);
}, [appliedFilters.search]);

const handleFilterChange = (filters: FilterState) => {
  setAppliedFilters(filters);
  setPage(1);
};


  useEffect(() => {
    if (isDemoMode) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

   const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
      });

      if (debouncedSearch.trim()) {
        params.set("search", debouncedSearch.trim());
      }

      if (
        appliedFilters.status !== "All Status"
      ) {
        params.set("status", appliedFilters.status.toLowerCase());
      }

      if (
        appliedFilters.price !== "All prices"
      ) {
        let minPrice: number | null = null;
  let maxPrice: number | null = null;

  switch (appliedFilters.price) {
    case "Under ₹500":
      minPrice = 0;
      maxPrice = 500;
      break;

    case "₹500 - ₹1,000":
      minPrice = 500;
      maxPrice = 1000;
      break;

    case "₹1,000 - ₹5,000":
      minPrice = 1000;
      maxPrice = 5000;
      break;

    case "Above ₹5,000":
      minPrice = 5000;
      maxPrice = null;
      break;
  }

  if (minPrice !== null) {
    params.set("minPrice", String(minPrice));
  }

  if (maxPrice !== null) {
    params.set("maxPrice", String(maxPrice));
  }
      } 

      if (appliedFilters.dateFrom) {
        params.set("dateFrom", appliedFilters.dateFrom);
      }

      if (appliedFilters.dateTo) {
        params.set("dateTo", appliedFilters.dateTo);
      }

      const response = await fetch(
        `/api/orders?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Unable to fetch orders");
      }

      setLiveOrders(result.data ?? []);

      if (result.pagination) {
        setPagination((prev) => ({
          ...prev,
          ...result.pagination,
        }));
      }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => controller.abort();
  }, [isDemoMode,  appliedFilters.status,
  appliedFilters.price,
  appliedFilters.dateFrom,
  appliedFilters.dateTo,
  debouncedSearch, page, pagination.limit,refreshKey]);

  // Convert API orders into the format used by the UI.
  const orders: Order[] = isDemoMode
    ? demoOrders.map((order) => ({
        id: order.id,
        amount: order.amount,
        status: order.status.toLowerCase(),
        customerName: "Demo Customer",
        orderedAt: new Date().toISOString(),
        items: mockOrderItems,
      }))
    : liveOrders.map((order) => ({
        id: `#ORD-${order.orderNumber}`,
        amount: order.total,
        status: order.paymentStatus.toLowerCase(),
        customerName: order.customer?.name || "Walk-in Customer",
        customerPhone: order.customer?.phone,
        orderedAt: order.orderedAt,
        items: order.items.map((item, index) => ({
          id: index + 1,
          name: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          soldToday: 0,
          trend: 0,
          category: "Popular" as const,
        })),
      }));

  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);

  // Select the first available order automatically.
 const selectedOrderId =
  orders.find((order) => order.id === selectedOrder)?.id ??
  orders[0]?.id ??
  null;

  const handleOrderSelect = (order: Order) => {
    setSelectedOrder(order.id);
  };

  const filteredOrders =
    activeFilter === "pending"
      ? orders.filter((order) => order.status === "pending")
      : orders;

  const selectedOrderData = orders.find((order) => order.id === selectedOrderId);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

  // const handleOrderSelect = (order: (typeof orders)[number]) => {
  //   setSelectedOrder(order.id);
  //   console.log("Selected order:", order);
  // };

  // const filteredOrders =
  //   activeFilter === "pending"
  //     ? orders.filter((order) => order.status === "Pending")
  //     : orders;

  return (
    <>
    <Filters  onFilterChange={handleFilterChange}/>
    <section
      className="
        relative mb-12  min-h-96 w-full
        overflow-hidden
        rounded-4xl
        bg-white
        text-primary-darkblue
      "
    >
      {/* ================= MOBILE ================= */}

        {/* Title */}
<div className="flex items-center justify-between gap-3 px-4 py-4 md:hidden">
  <div className="flex items-center gap-2">
    <h2 className="shrink-0 text-sm font-medium">Recent Orders</h2>

    <button
      type="button"
      onClick={handleRefresh}
      disabled={loading}
      title="Refresh orders"
      aria-label="Refresh orders"
      className="flex size-7 shrink-0 items-center justify-center rounded-full border border-primary-darkblue/10 text-primary-darkblue/60 transition hover:bg-primary-darkblue/5 disabled:opacity-50"
    >
      <FiRefreshCw
        size={13}
        className={loading ? "animate-spin" : ""}
      />
    </button>
  </div>

  {/* Keep your existing Mobile pills here */}
        {/* Mobile pills */}
        <nav className="flex shrink-0 items-center gap-1 rounded-full bg-primary-darkblue/10 p-1">
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            aria-pressed={activeFilter === "all"}
            className={`
              cursor-pointer rounded-full
              px-3 py-1.5
              text-[11px] font-semibold
              text-primary-darkblue/50
              transition-all duration-200
              active:scale-95
              ${
                activeFilter === "all"
                  ? "bg-primary-darkblue text-white font-bold"
                  : "hover:bg-white/10"
              }
            `}
          >
            All
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter("pending")}
            aria-pressed={activeFilter === "pending"}
            className={`
              cursor-pointer rounded-full
              px-3 py-1.5
              text-[11px] font-semibold
              text-primary-darkblue/50
              transition-all duration-200
              active:scale-95
              ${
                activeFilter === "pending"
                  ? "bg-primary-darkblue text-white font-bold"
                  : "hover:bg-white/10"
              }
            `}
          >
            Pending
          </button>
        </nav>
      </div>

      {/* ================= TABLET + DESKTOP ================= */}
      <div className="flex flex-col md:grid grid-cols-[minmax(280px,1fr)_minmax(0,2fr)] gap-6 py-2 px-3 md:pt-20">
        {/* Title */}
      <div className="absolute left-6 top-6 hidden items-center gap-2 md:flex">
  <h2 className="text-lg font-medium">Recent Orders</h2>

  <button
    type="button"
    onClick={handleRefresh}
    disabled={loading}
    title="Refresh orders"
    aria-label="Refresh orders"
    className="flex size-8 cursor-pointer shrink-0 items-center justify-center rounded-lg border border-primary-darkblue/10 text-primary-darkblue/50 transition hover:bg-primary-darkblue/5 hover:text-primary-darkblue disabled:opacity-50"
  >
    <FiRefreshCw
      size={13}
      className={loading ? "animate-spin" : ""}
    />
  </button>
</div>

        {/* Top-center notch */}
        <div
          className="
          absolute left-1/2 top-0 z-10
          hidden
          -translate-x-1/2
          rounded-b-[2rem]
          bg-primary-darkblue
          px-3 pb-3 pt-2
          md:block
        "
        >
          <nav className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              aria-pressed={activeFilter === "all"}
              className={`
              cursor-pointer rounded-full px-5 py-2.5
              text-xs font-semibold
              transition-all duration-200
              active:scale-95
              ${
                activeFilter === "all"
                  ? "bg-primary-lightgreen text-primary-darkblue font-bold"
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              }
            `}
            >
              All Orders
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter("pending")}
              aria-pressed={activeFilter === "pending"}
              className={`
              cursor-pointer rounded-full px-5 py-2.5
              text-xs font-semibold
              transition-all duration-200
              active:scale-95
              ${
                activeFilter === "pending"
                  ? "bg-primary-lightgreen text-primary-darkblue font-bold"
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              }
            `}
            >
              Pending
            </button>
          </nav>
        </div>

        {/* Left cut */}
        <div
          className="
          pointer-events-none
          absolute left-1/2 top-0
          hidden
          h-10 w-10
          -translate-x-[calc(50%+7.825rem)]
          rounded-tr-[1.75rem]
          bg-white
          shadow-[12px_-12px_0_0_var(--color-primary-darkblue)]
          md:block
        "
        />

        {/* Right cut */}
        <div
          className="
          pointer-events-none
          absolute left-1/2 top-0
          hidden
          h-10 w-10
          translate-x-[calc(50%+5.31rem)]
          rounded-tl-[1.75rem]
          bg-white
          shadow-[-12px_-12px_0_0_var(--color-primary-darkblue)]
          md:block
        "
        />

        {/* Orders list */}
        <div className="w-full">
          <div className="flex flex-col gap-2">
            {filteredOrders?.length==0 ? (
  <div className="flex min-h-50 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary-darkblue/15 px-4 text-center">
    <span className="text-sm font-semibold text-primary-darkblue/60">
      No Orders Found
    </span>
    <span className="text-xs text-primary-darkblue/35">
      No orders matched your selected filters.
    </span>
  </div>
) :filteredOrders.map((order, index) => {
              const isPaid = order.status === "paid";
              const isSelected = selectedOrderId === order.id;

              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => handleOrderSelect(order)}
                  aria-pressed={isSelected}
                  style={{
                    animationDelay: `${index * 70}ms`,
                  }}
                  className={`
            group grid w-full
            grid-cols-[minmax(0,1fr)_1rem_5.5rem]
sm:grid-cols-[minmax(0,1fr)_3rem_7rem]

            items-center
            gap-2 sm:gap-3
            cursor-pointer
            rounded-full
            border
            px-2.5 py-2 sm:px-3
            text-left
            outline-none

            animate-order-in

            transition-all duration-300 ease-out
            active:scale-[0.99]

            ${
              isSelected
                ? `
                  border-primary-darkblue
                  bg-primary-darkblue
                  text-white
                  shadow-[0_6px_20px_rgba(0,0,0,0.14)]
                `
                : `
                  border-primary-darkblue/8
                  bg-transparent
                  text-primary-darkblue
                  hover:-translate-y-px
                  hover:border-primary-darkblue/15
                  hover:bg-primary-darkblue/[0.035]
                  hover:shadow-[0_5px_18px_rgba(0,0,0,0.06)]
                `
            }

            focus-visible:ring-2
            focus-visible:ring-primary-lightgreen
            focus-visible:ring-offset-2
          `}
                >
                  {/* Customer / Order */}
                  <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <div
                      className={`
                flex h-8 w-8 sm:h-9 sm:w-9
                shrink-0
                items-center justify-center
                rounded-full
                transition-all duration-300

                ${
                  isSelected
                    ? "bg-white/10 text-white"
                    : "bg-primary-darkblue/6 text-primary-darkblue/40 group-hover:bg-primary-darkblue/9 group-hover:text-primary-darkblue/60"
                }
              `}
                    >
                      <IoPersonCircleOutline size={22} className="sm:hidden" />
                      <IoPersonCircleOutline
                        size={25}
                        className="hidden sm:block"
                      />
                    </div>

                    <div className="min-w-0">
                      <span
                        className={`
                  block truncate
                  text-[11px] sm:text-xs
                  font-semibold
                  tracking-tight
                  ${isSelected ? "text-white" : "text-primary-darkblue"}
                `}
                      >
                        {order.id}
                      </span>

                      <span
                        className={`
                  mt-0.5 block truncate
                  text-[9px] sm:text-[10px]
                  ${isSelected ? "text-white/45" : "text-primary-darkblue/35"}
                `}
                      >
                        {/* 12th June · 12:25 PM */}
                        {formatDate(order.orderedAt)} ·{" "}
                        {formatTime(order.orderedAt)}
                      </span>
                    </div>
                  </div>

                  {/* Status */}
                  <div
                    className={`
              relative
              flex
              h-6 sm:h-7
              w-auto
              min-w-[4.5rem] sm:min-w-[5.5rem]
              shrink-0
              items-center
              justify-center
              gap-1
              overflow-hidden
              rounded-full
              px-2  sm:px-3
              text-[10px] sm:text-xs
              font-bold

              ${
                isPaid
                  ? isSelected
                    ? "bg-primary-lightgreen text-primary-darkblue"
                    : "bg-primary-lightgreen/90 text-primary-darkblue"
                  : isSelected
                    ? "bg-white/10 text-orange-400"
                    : "text-primary-darkblue"
              }
            `}
                  >
                    {!isPaid && (
                      <span
                        aria-hidden="true"
                        className="
                  pointer-events-none
                  absolute inset-0 
                  opacity-30
                  [background-image:repeating-linear-gradient(135deg,rgba(55,65,81,0.65)_0px,rgba(55,65,81,0.65)_3px,transparent_3px,transparent_9px)]
                "
                      />
                    )}

                    <span className="relative z-10 flex items-center gap-1">
                      {isPaid ? (
                        <IoCheckmarkCircle size={12} />
                      ) : (
                        <IoTimeOutline size={12} />
                      )}

                      <span>
                        {order.status.charAt(0).toUpperCase() +
                          order.status.slice(1)}
                      </span>
                    </span>
                  </div>

                  {/* Amount */}
                  <span
                    className={`
              min-w-0
              shrink-0
              truncate
              text-right
              text-[11px] sm:text-xs
              font-bold
              tracking-tight

              ${
                isSelected ? "text-primary-lightgreen" : "text-primary-darkblue"
              }
            `}
                  >
                    ₹{order.amount.toLocaleString("en-IN")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* order details */}
        <div
          className="
    w-full 
    rounded-3xl sm:rounded-4xl
    bg-primary-darkblue
    p-4 sm:p-5 lg:p-6 mb-1
    text-white
    shadow-[0_20px_50px_rgba(0,0,0,0.12)]
  "
        >
          {/* ROW 1 — Invoice / Date / Total */}
          <div
            className="
      grid
      grid-cols-1
      gap-5
      sm:grid-cols-[minmax(0,1fr)_auto]
      sm:gap-6
      lg:grid-cols-[2fr_1fr_1fr]
      lg:items-center
      lg:gap-8
    "
          >
            {/* Invoice Details */}
            <div className="min-w-0">
              <p
                className="
          text-[9px] sm:text-[10px]
          font-medium
          uppercase
          tracking-wider
          text-white/35
        "
              >
                Invoice Details
              </p>

              <div className="mt-1.5 sm:mt-2 flex min-w-0 items-center gap-1.5 sm:gap-2">
                <span className="shrink-0 text-xs sm:text-sm text-white/40">
                  #
                </span>

                <span
                  className="
            min-w-0
            truncate
            text-xl sm:text-2xl lg:text-3xl
            font-semibold
            tracking-tight
          "
                >
                  {selectedOrderData?.id.replace("#", "") || "—"}
                </span>

                <span
                  className={`
            shrink-0
            rounded-full
            py-0.5 sm:py-1
            text-[10px] sm:text-sm
            font-bold
            ${
              selectedOrderData?.status === "pending"
                ? "bg-orange-400/10 px-2 text-orange-300"
                : "bg-primary-lightgreen/15 px-2 sm:px-3 text-primary-lightgreen/80"
            }
          `}
                >
                  {selectedOrderData?.status || "-"}
                </span>
              </div>
            </div>

            {/* Date */}
            <div className="min-w-0">
              <p
                className="
          text-[9px] sm:text-[10px]
          font-medium
          uppercase
          tracking-wider
          text-white/35
        "
              >
                Date
              </p>

              <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm font-semibold">
                {/* 27 Aug 2026 */}
                {selectedOrderData
                  ? formatDate(selectedOrderData.orderedAt)
                  : "—"}
              </p>
              <p className="text-xs text-white/50">
                {selectedOrderData?.customerName || "Walk-in Customer"}
              </p>
            </div>

            {/* Total */}
            <div className="min-w-0">
              <p
                className="
          text-[9px] sm:text-[10px]
          font-medium
          uppercase
          tracking-wider
          text-white/35
        "
              >
                Total
              </p>

              <div className="mt-1 flex items-center gap-1">
                <span className="text-xs sm:text-sm font-semibold text-white/35">
                  ₹
                </span>

                <span className="truncate text-xl sm:text-2xl font-bold">
                  {selectedOrderData?.amount.toLocaleString("en-IN") ??
                    "—"}{" "}
                </span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="my-4 sm:my-5 h-px bg-white/10" />

          {/* ROW 2 — Bill */}
          <div className="mt-1 min-w-0 sm:mt-2">
            {/* Bill Header */}
            <div className="mb-2.5 flex items-center justify-between gap-3 sm:mb-3">
              <span
                className="
        text-[9px] sm:text-[10px]
        font-semibold
        uppercase
        tracking-[0.14em]
        text-white/35
      "
              >
                Bill
              </span>

              <span
                className="
        shrink-0
        rounded-full
        bg-white/5
        px-2 sm:px-2.5
        py-1
        text-[8px] sm:text-[9px]
        font-medium
        text-white/40
      "
              >
                {(isDemoMode ? mockOrderItems : selectedOrderData?.items)
                  ?.length ?? 0}{" "}
                Items
              </span>
            </div>

            <div className="relative min-w-0">
              {/* Ambient edge glow */}
              <div
                className="
        pointer-events-none
        absolute
        -inset-x-4
        -top-4
        h-24
        bg-primary-lightgreen/[0.035]
        blur-3xl
      "
              />

              {/* Items */}
              <div
                className="
    relative
    flex
    flex-col
    gap-2.5
    py-1

    sm:grid
    sm:grid-flow-col
    sm:grid-rows-2  
    sm:auto-cols-[minmax(280px,1fr)]
    sm:gap-3
    sm:overflow-x-auto
    sm:snap-x
    sm:snap-mandatory

    [-ms-overflow-style:none]
    scrollbar-none
    [&::-webkit-scrollbar]:hidden
  "
  style={{
    gridTemplateRows:
      ((isDemoMode ? mockOrderItems : selectedOrderData?.items)?.length ?? 0) <= 2
        ? "auto"
        : undefined,
  }}
              >
                {(isDemoMode ? mockOrderItems : selectedOrderData?.items)?.map(
                  (item: OrderItem, index: number) => (
                    <div key={index} className="snap-start">
                      <OrderItemCard item={item} rank={index + 1} />
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
