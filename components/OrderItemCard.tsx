// import { ArrowUpRight, Flame, TrendingUp } from "lucide-react";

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
    id: 3,
    name: "Peri Peri Chicken Pizza",
    quantity: 2,
    unitPrice: 349,
    modifier: "Extra Cheese",
    soldToday: 8,
    trend: 24.8,
    category: "Trending",
  },
  {
    id: 4,
    name: "Classic Cold Coffee",
    quantity: 4,
    unitPrice: 140,
    modifier: "Less Sugar",
    soldToday: 15,
    trend: 8.6,
    category: "Popular",
  },
];

export function OrderItemCard({
  item,
  rank,
}: {
  item: OrderItem;
  rank: number;
}) {
  const revenue = item?.quantity * item?.unitPrice;

  return (
    <div
      className="
        group relative
        w-full
        min-w-0
        snap-start

        sm:w-auto
        sm:min-w-65

        overflow-hidden
        rounded-xl
        sm:rounded-2xl

        border border-white/8
        bg-linear-to-br
        from-white/7.5
        via-white/4.5
        to-white/2.5

        p-2.5
        sm:p-3.5

        shadow-[0_8px_30px_rgba(0,0,0,0.14)]
        transition-all duration-300 ease-out

        hover:-translate-y-0.5
        hover:border-white/[0.14]
        hover:shadow-[0_16px_40px_rgba(0,0,0,0.24)]
      "
    >
      {/* Ambient glow */}
      <div
        className="
          pointer-events-none absolute
          -right-8 -top-8
          h-20 w-20
          sm:-right-10 sm:-top-10
          sm:h-28 sm:w-28
          rounded-full
          bg-white/20
          blur-3xl
          transition-opacity duration-500
          group-hover:opacity-100
        "
      />

      {/* Top highlight */}
      <div
        className="
          pointer-events-none absolute
          inset-x-0 top-0
          h-px
          bg-linear-to-r
          from-transparent
          via-white/15
          to-transparent
        "
      />

      <div className="relative min-w-0">
        {/* Header */}
        <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-3">
          
          {/* Product */}
          <div className="flex min-w-0 flex-1 items-start gap-2 sm:gap-2.5">
            
            {/* Rank */}
            <div
              className="
                flex
                h-6 w-6
                sm:h-7 sm:w-7
                shrink-0
                items-center
                justify-center
                rounded-md sm:rounded-lg
                border border-white/[0.07]
                bg-white/4.5
                text-[9px] sm:text-[10px]
                font-bold
                text-white/35
              "
            >
              #{rank}
            </div>

            <div className="min-w-0 flex-1">
              {/* Product */}
              <p
                title={item?.name}
                className="
                  truncate
                  text-[11px]
                  sm:text-[13px]
                  font-semibold
                  tracking-[-0.015em]
                  text-white/95
                "
              >
                {item?.name}
              </p>

              {/* Modifier */}
              {item?.modifier && (
                <div className="mt-0.5 sm:mt-1 flex min-w-0 items-center gap-1">
                  <span className="shrink-0 text-[8px] sm:text-[9px] text-white/25">
                    +
                  </span>

                  <span
                    title={item?.modifier}
                    className="
                      min-w-0
                      max-w-full
                      truncate
                      rounded-md
                      bg-white/4.5
                      px-1.5 py-0.5
                      text-[8px] sm:text-[9px]
                      font-medium
                      text-white/45
                    "
                  >
                    {item?.modifier}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Revenue */}
          <div className="shrink-0 text-right">
            <p
              className="
                text-[13px]
                sm:text-[15px]
                font-bold
                tracking-[-0.02em]
                text-primary-lightgreen
              "
            >
              ₹{revenue.toLocaleString("en-IN")}
            </p>

            <p
              className="
                mt-0.5
                text-[7px]
                sm:text-[8px]
                uppercase
                tracking-[0.12em]
                text-white/20
              "
            >
              revenue
            </p>
          </div>
        </div>

        {/* Stats */}
        <div
          className="
            mt-2.5
            sm:mt-3.5

            flex
            min-w-0
            items-center
            justify-between
            gap-2

            rounded-lg
            sm:rounded-xl

            border border-white/5
            bg-black/12

            px-2
            py-1.5
            sm:px-2.5
            sm:py-2
          "
        >
          {/* Qty */}
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <span className="text-[9px] sm:text-[10px] text-white/30">
              Qty
            </span>

            <span className="text-[9px] sm:text-[10px] font-semibold text-white/70">
              {item?.quantity}
            </span>

            <span className="text-[8px] sm:text-[9px] text-white/15">
              ×
            </span>

            <span className="truncate text-[9px] sm:text-[10px] text-white/40">
              ₹{item?.unitPrice}
            </span>
          </div>

          {/* Divider */}
          <div className="h-3 w-px shrink-0 bg-white/[0.07]" />

          {/* Sold */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <span className="text-[9px] sm:text-[10px] text-white/30">
              Sold
            </span>

            <span className="text-[9px] sm:text-[10px] font-semibold text-white/70">
              {item?.soldToday}
            </span>

            <span className="hidden sm:inline text-[9px] text-white/25">
              today
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
