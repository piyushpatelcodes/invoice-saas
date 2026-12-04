// import { ArrowUpRight, Flame, TrendingUp } from "lucide-react";

import { Product } from "@/app/dashboard/orders/take-order/page";

type ProductItem = {
  id: number;
  name: string;
  sellingPrice: number;
  isAvailable: boolean;
  category: string;
};

const mockProductItems: ProductItem[] = [
  {
    id: 1,
    name: "Double Chocolate Waffle",
    sellingPrice: 180,
    isAvailable: true,
    category: "Best Seller",
  },
  {
    id: 2,
    name: "Paneer Butter Masala",
    isAvailable: true,
    sellingPrice: 220,
    category: "Popular",
  },
  {
    id: 3,
    name: "Peri Peri Chicken Pizza",
    isAvailable: true,
    sellingPrice: 349,
    category: "Trending",
  },
  {
    id: 4,
    name: "Classic Cold Coffee",
    isAvailable: true,
    sellingPrice: 140,
    category: "Popular",
  },
];

export function ProductItemCard({
  item,
  rank,
  quantity,
  onQuantityChange,
}: {
  item: Product;
  rank: number;
   quantity: number;
  onQuantityChange: (quantity: number) => void;
}) {
  // const revenue = item?.quantity * item?.sellingPrice;

return (
  <div
    className={`
      group relative
      w-full min-w-0 snap-start
      sm:w-auto sm:min-w-65
      overflow-hidden

      rounded-lg min-[400px]:rounded-xl sm:rounded-2xl
      border border-white/8
 bg-linear-to-br
  ${
    quantity > 0
      ? "from-green-500/30 via-green-700/30 to-green-900/50"
      : "from-white/7.5 via-white/4.5 to-white/2.5"
  }
      p-2 min-[400px]:p-2.5 sm:p-3.5

      shadow-[0_8px_30px_rgba(0,0,0,0.14)]
      transition-all duration-300 ease-out
      hover:-translate-y-0.5
      hover:border-white/[0.14]
      hover:shadow-[0_16px_40px_rgba(0,0,0,0.24)]
    `}
  >
    {/* Ambient glow */}
    <div
      className="
        pointer-events-none absolute
        -right-8 -top-8 h-16 w-16
        sm:h-28 sm:w-28 sm:-right-10 sm:-top-10
        rounded-full bg-white/20 blur-3xl
        transition-opacity duration-500
        group-hover:opacity-100
      "
    />

    {/* Top highlight */}
    <div
      className="
        pointer-events-none absolute inset-x-0 top-0 h-px
        bg-linear-to-r from-transparent via-white/15 to-transparent
      "
    />

    <div className="relative min-w-0">

      {/* Header */}
      <div
        className="
          flex min-w-0 items-start gap-1.5 sm:gap-3
        "
      >
        {/* Product */}
        <div className="flex min-w-0 flex-1 items-start gap-1.5 sm:gap-2.5">

          {/* Rank */}
          <div
            className="
              flex h-5 w-5 min-[400px]:h-6 min-[400px]:w-6
              sm:h-7 sm:w-7 shrink-0
              items-center justify-center
              rounded-md sm:rounded-lg
              border border-white/[0.07]
              bg-white/4.5
              text-[8px] sm:text-[10px]
              font-bold text-white/35
            "
          >
            #{rank}
          </div>

          {/* Name and category */}
          <div className="min-w-0 flex-1">

            {/* Full product name */}
            <p
              title={item?.name}
              className="
                break-words whitespace-normal
                text-[10px] min-[400px]:text-[11px]
                sm:text-[13px]
                font-semibold
                leading-snug
                tracking-[-0.015em]
                text-white/95
                sm:truncate
              "
            >
              {item?.name}
            </p>

            {/* Category */}
            {item?.category && (
              <div className="mt-1 flex min-w-0">
                <span
                  title={item?.category?.name}
                  className="
                    min-w-0 max-w-full
                    whitespace-normal break-words
                    rounded-md bg-white/4.5
                    px-1.5 py-0.5
                    text-[7px] min-[400px]:text-[8px]
                    sm:text-[9px]
                    font-medium text-white/45
                    sm:truncate
                  "
                >
                  {item.category.name}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Desktop price: original position */}
        <div className="hidden sm:block shrink-0 text-right">
          <p
            className="
              text-[15px] font-bold tracking-[-0.02em]
              text-primary-lightgreen
            "
          >
            ₹{item.sellingPrice.toLocaleString("en-IN")}
          </p>

          <p
            className="
              mt-0.5 text-[8px] uppercase
              tracking-[0.12em] text-white/20
            "
          >
            Price
          </p>
        </div>
      </div>

      {/* Mobile price */}
      <div className="mt-1.5 sm:hidden min-w-0 ">
        <p
          className="
            break-words whitespace-normal
            text-[11px] min-[400px]:text-xs
            font-bold tracking-[-0.02em] 
            text-primary-lightgreen
          "
        >
          ₹{item.sellingPrice.toLocaleString("en-IN")}
        </p>
      </div>

      {/* Quantity / Add to cart */}
      <div
        className="
          mt-2 min-[400px]:mt-2.5 sm:mt-3.5
          flex min-w-0 items-center justify-between gap-2
          rounded-lg sm:rounded-xl
          border border-white/5
          bg-black/12
          px-1.5 py-1.5 min-[400px]:px-2
          sm:px-2.5 sm:py-2
        "
      >

        {/* Desktop Qty label */}
        <div className="hidden sm:flex min-w-0 items-center gap-1.5 sm:gap-2">
          <span className="text-[10px] text-white/30">
            Qty
          </span>

          <span className="text-[10px] font-semibold text-white/70 tabular-nums">
            {quantity}
          </span>
        </div>

        {/* Desktop divider */}
        <div className="hidden sm:block h-4 w-px shrink-0 bg-white/[0.07]" />

        {/* Mobile Add button */}
        <div className="sm:hidden w-full min-w-0">
          {quantity === 0 ? (
            <button
              type="button"
              onClick={() => onQuantityChange(1)}
              aria-label={`Add ${item?.name} to cart`}
              className="
                w-full min-h-7
                flex items-center justify-center gap-1
                rounded-md
                border border-primary-lightgreen/50
                bg-primary-lightgreen/10
                px-2 py-1
                text-[10px] font-semibold
                text-primary-lightgreen
                transition-all duration-200
                hover:bg-primary-lightgreen/20
                active:scale-[0.97]
                animate-in fade-in duration-200
              "
            >
              <span className="text-sm leading-none">+</span>
              <span>Add</span>
            </button>
          ) : (
            <div
              className="
                flex w-full items-center justify-center
                gap-3
                animate-in fade-in zoom-in-95 duration-200
              "
            >
              <button
                type="button"
                onClick={() =>
                  onQuantityChange(Math.max(0, quantity - 1))
                }
                aria-label="Decrease quantity"
                className="
                  flex h-7 w-7 shrink-0
                  items-center justify-center
                  rounded-md
                  border border-white/10
                  bg-white/[0.04]
                  text-xs text-white/80
                  transition-all duration-150
                  hover:bg-white/10
                  active:scale-90
                "
              >
                −
              </button>

              <span
                className="
                  min-w-6 text-center
                  text-xs font-semibold
                  text-white tabular-nums
                "
              >
                {quantity}
              </span>

              <button
                type="button"
                onClick={() => onQuantityChange(quantity + 1)}
                aria-label="Increase quantity"
                className="
                  flex h-7 w-7 shrink-0
                  items-center justify-center
                  rounded-md
                  border border-white/10
                  bg-white/[0.04]
                  text-xs text-white/80
                  transition-all duration-150
                  hover:bg-white/10
                  active:scale-90
                "
              >
                +
              </button>
            </div>
          )}
        </div>

        {/* Desktop quantity controls: original design */}
        <div className="hidden sm:flex items-center gap-2">
          {quantity>0 ?(
               <>
               <button
            type="button"
            onClick={() =>
              onQuantityChange(Math.max(0, quantity - 1))
            }
            disabled={quantity <= 0}
            aria-label="Decrease quantity"
            className="
              flex h-6 w-6 items-center justify-center
              rounded-md border border-white/10
              bg-white/[0.04]
              text-white/70
              transition-colors
              hover:bg-white/10 hover:text-white
              active:scale-95
              disabled:cursor-not-allowed disabled:opacity-30
            "
          >
            −
          </button>

          <span className="min-w-4 text-center text-md font-semibold text-white tabular-nums">
            {quantity}
          </span>

          <button
            type="button"
            onClick={() => onQuantityChange(quantity + 1)}
            aria-label="Increase quantity"
            className="
              flex h-6 w-6 items-center justify-center
              rounded-md border border-white/10
              bg-white/[0.04]
              text-white/70
              transition-colors
              hover:bg-white/10 hover:text-white
              active:scale-95
            "
          >
            +
          </button>
                         </>

          ):(
   <button
              type="button"
              onClick={() => onQuantityChange(1)}
              aria-label={`Add ${item?.name} to cart`}
              className="
                w-full min-h-7
                flex items-center justify-center gap-1
                rounded-md
                border border-primary-lightgreen/50
                bg-primary-lightgreen/10
                px-2 py-1
                text-[10px] font-semibold
                text-primary-lightgreen
                transition-all duration-200
                hover:bg-primary-lightgreen/20
                active:scale-[0.97]
                animate-in fade-in duration-200
              "
            >
              <span className="text-sm leading-none">+</span>
              <span>Add</span>
            </button>

          )}

       
        </div>
      </div>
    </div>
  </div>
);
}