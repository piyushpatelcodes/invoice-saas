
"use client";

import { useMemo, useRef, useState } from "react";
import {
  FiPlus,
  FiMinus,
  FiShoppingBag,
  FiSearch,
  FiX,
  FiCheck,
} from "react-icons/fi";

import Filters, { FilterState } from "@/components/Filters";
import { useAuth } from "@/contexts/AuthContext";
import { Product } from "@/app/dashboard/orders/take-order/page";
import { ProductItemCard } from "./ProductItemCard";
import OrderConfirmationModal, { OrderConfirmationPayload } from "./OrderConfirmationModal";
import { toast } from "@yusufceng1z/ding-react";

type Props = {
  initialProducts: Product[];
  isDemoMode: boolean;
};
type Cart = Record<string, number>;

export default function TakeOrderClient({
  initialProducts,
  isDemoMode,
}: Props) {
  const { membership } = useAuth();
  const [filters, setFilters] = useState<FilterState>({
  price: "All prices",
  status: "All Status",
  dateFrom: "",
  dateTo: "",
  search: "",
});
const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
const [isSubmitting, setIsSubmitting] = useState(false);
const [orderError, setOrderError] = useState("");
const searchRef = useRef<HTMLDivElement>(null);

const handleFilterChange = (newFilters: FilterState) => {
  setFilters(newFilters);
};



  // Single source of truth for cart quantities
  const [cart, setCart] = useState<Cart>({});
  const [search, setSearch] = useState("");

  // Update cart quantity
  const updateQuantity = (productId: string, quantity: number) => {
    setCart((previousCart) => {
      const nextCart = { ...previousCart };

      if (quantity <= 0) {
        delete nextCart[productId];
      } else {
        nextCart[productId] = quantity;
      }

      return nextCart;
    });
  };

  // Filter available products
 const products = useMemo(() => {
  const searchTerm = search.trim().toLowerCase();

  return initialProducts.filter((product) => {
    // Availability
    if (!product.isActive || !product.isAvailable) {
      return false;
    }

    // Search
    if (
      searchTerm &&
      !product.name.toLowerCase().includes(searchTerm)
    ) {
      return false;
    }

    // Price filter
    if (filters.price !== "All prices") {
      const price = product.sellingPrice;
      console.log("🚀 ~ TakeOrderClcdcfdsfient ~ filters:", filters)

      switch (filters.price) {
        case "Under ₹100":
          if (price >= 100) return false;
          break;

        case "₹100 - ₹500":
          if (price < 100 || price > 200) return false;
          break;

        case "Above ₹500":
          if (price <= 500) return false;
          break;
      }
    }

    return true;
  });
}, [initialProducts, search, filters.price]);

  // Derive selected products from cart
  const selectedItems = useMemo(() => {
    return initialProducts
      .filter((product) => (cart[product._id] ?? 0) > 0)
      .map((product) => {
        const quantity = cart[product._id];

        return {
          ...product,
          quantity,
          total: product.sellingPrice * quantity,
        };
      });
  }, [initialProducts, cart]);

  // Calculate order summary
  const { totalItems, subtotal } = useMemo(() => {
    return selectedItems.reduce(
      (summary, item) => ({
        totalItems: summary.totalItems + item.quantity,
        subtotal: summary.subtotal + item.total,
      }),
      {
        totalItems: 0,
        subtotal: 0,
      }
    );
  }, [selectedItems]);


const handlePlaceOrder = async (
  details: OrderConfirmationPayload
) => {
  if (isSubmitting || selectedItems.length === 0) return;

  setIsSubmitting(true);
  setOrderError("");

  try {
    const orderPromise = fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        items: selectedItems.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
        })),

        customer: {
          name: details.customerName,
          phone: details.customerPhone,
        },

        paymentMethod: details.paymentMethod,
        notes: details.notes,
        discountType: details.discountType,
      discountValue: Number(details.discountValue),

      // Tax
      taxType: details.taxType,
      taxValue: Number(details.taxValue),
      }),
    }).then(async (response) => {
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to place order.");
      }

      return result;
    });

    const result = await toast.promise(orderPromise, {
      loading: "Placing your order...",
      success: "Order placed successfully!",
      error: (error) =>
        error instanceof Error
          ? error.message
          : "Unable to place order.",
    });

    setIsOrderModalOpen(false);
    setCart({});

  } catch (error) {
    setOrderError(
      error instanceof Error
        ? error.message
        : "Something went wrong."
    );
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="min-h-screen space-y-5 pb-28 text-slate-100">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
       

          <p className="mt-1 text-xs text-slate-400">
            Choose products to add to your order
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isDemoMode && (
            <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-[10px] font-semibold text-amber-300">
              DEMO
            </span>
          )}

     
        </div>
      </div>

      {/* Search and filters */}
      <div className="space-y-3">
        <Filters visible={[ "price"]}  priceOptionsParam={[
    "All prices",
    "Under ₹100",
    "₹100 - ₹500",
    "Above ₹500",
  ]}  onFilterChange={handleFilterChange} />

        <div ref={searchRef} className="relative">
          <FiSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            size={17}
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
             onFocus={() => {
      searchRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }}
            placeholder="Search products..."
            className="
              w-full rounded-xl
              border border-white/10
              bg-[#1c2029]
              py-3 pl-10 pr-10
              text-sm text-white
              outline-none transition
              placeholder:text-slate-500
              focus:border-blue-500/60
              focus:ring-2 focus:ring-blue-500/10
            "
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="
                absolute right-3 top-1/2
                -translate-y-1/2
                text-slate-400 hover:text-white
              "
            >
              <FiX size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Product heading */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-white">
            Products
          </h2>

          <p className="mt-0.5 text-[11px] text-slate-500">
            {products.length} available products
          </p>
        </div>

        {totalItems > 0 && (
          <span className="
            flex items-center gap-1.5
            rounded-full bg-blue-500/10
            px-3 py-1.5
            text-[11px] font-semibold text-blue-400
          ">
            <FiCheck size={13} />
            {totalItems} selected
          </span>
        )}
      </div>

      {/* Product grid */}
      {products.length === 0 ? (
        <div className="
          rounded-2xl border border-white/10
          bg-white/[0.02]
          px-5 py-12 text-center
        ">
          <FiShoppingBag className="mx-auto mb-3 text-3xl text-slate-500" />

          <p className="text-sm font-medium text-slate-300">
            No products found
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Try searching with another name.
          </p>
        </div>
      ) : (
        <div className="
          grid w-full min-w-0
          grid-cols-2 gap-2 md:gap-6
          md:grid-cols-3
          xl:grid-cols-4
        ">
          {products.map((product, index) => (
            <ProductItemCard
              key={product._id}
              item={product}
              rank={index + 1}
              quantity={cart[product._id] ?? 0}
              onQuantityChange={(quantity) =>
                updateQuantity(product._id, quantity)
              }
            />
          ))}
        </div>
      )}

      {/* Sticky order summary */}
      <div className="
        fixed inset-x-0 bottom-0 z-40
        border-t border-white/10
        bg-[#141720]/95
        px-3 py-3 sm:px-5
        shadow-2xl backdrop-blur-xl
      ">
        <div className="
          mx-auto flex max-w-7xl
          items-center justify-between gap-3
        ">

          {/* Summary */}
          <div className="min-w-0">
            <div className="
              flex items-center gap-1.5
              text-[11px] text-slate-400
            ">
              <FiShoppingBag size={13} />
              {totalItems} items in order
            </div>

            <p className="
              mt-0.5 text-lg font-extrabold
              tracking-tight text-white
            ">
              ₹{subtotal.toFixed(2)}
            </p>
          </div>

          {/* Continue */}
       
          <button
            type="button"
            disabled={selectedItems.length === 0}
              onClick={() => {
    setOrderError("");
    setIsOrderModalOpen(true);
  }}

            className="
              flex shrink-0 items-center justify-center gap-2
              rounded-xl bg-blue-600
              px-5 py-3
              text-xs font-bold text-white
              shadow-lg shadow-blue-600/20
              transition
              hover:bg-blue-500
              active:scale-[0.97]
              disabled:cursor-not-allowed
              disabled:opacity-40
              sm:px-7 sm:text-sm
            "
          >
            Continue
            <FiShoppingBag size={15} />
          </button>

        </div>
      </div>
         <OrderConfirmationModal
  isOpen={isOrderModalOpen}
  items={selectedItems}
  isSubmitting={isSubmitting}
  error={orderError}
  onClose={() => setIsOrderModalOpen(false)}
  onConfirm={handlePlaceOrder}
/>
    </div>
  );
}