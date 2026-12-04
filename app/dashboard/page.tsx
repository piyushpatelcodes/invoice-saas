const monthlySales = [
  { month: "May", value: 62, amount: "₹32k" },
  { month: "Jun", value: 78, amount: "₹41k" },
  { month: "Jul", value: 54, amount: "₹28k" },
  { month: "Aug", value: 92, amount: "₹52k" },
];

const topFoods = [
  {
    name: "Double Chocolate Waffle",
    amount: "₹12,500",
    value: 100,
  },
  {
    name: "Cold Coffee",
    amount: "₹9,800",
    value: 78,
  },
  {
    name: "Sandwhich",
    amount: "₹7,200",
    value: 58,
  },
];

import { HiOutlineArrowLongRight } from "react-icons/hi2";
import Filters from "@/components/Filters"
import Orders from "@/components/Orders"
import Footer from "@/components/Footer"

export default function DashboardPage() {
  return (
    <>
    <section className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
   {/* card1 */}
   
      <article
        className="
          rounded-3xl
          border border-white/10
          bg-linear-to-br from-gray-800/20 to-black/20
          p-5 sm:p-6
          text-white
          backdrop-blur-sm
        "
      >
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
        {/* KPI Row */}
        <div className="grid  gap-6 grid-cols-2 lg:grid-cols-3  sm:gap-4">
          {/* Today's Sales */}
          <div className="min-w-0">
            <span className="md:text-sm text-xs font-medium text-white/50">
              Today&apos;s Sales
            </span>

            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-sm text-white/40">Rs.</span>

              <span className="text-2xl font-semibold tracking-tight sm:text-4xl text-primary-lightgreen">
                1,000
              </span>
              {/* <IoMdArrowDropupCircle color="#45fe44" size={22} className="animate-arrow-up" />
              <IoMdArrowDropupCircle color="#fe3333" size={22} className="rotate-180 animate-pulse" /> */}
            </div>
          </div>

          {/* Sales This Month */}
          <div className="min-w-0">
            <span className="md:text-sm text-xs font-medium text-white/50">
              Sales This Month
            </span>

            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-sm text-white/40">Rs.</span>

              <span className="text-2xl font-semibold tracking-tight sm:text-4xl">
                4,500
              </span>
            </div>
          </div>

          {/* Working Days */}
          <div className="min-w-0">
            <span className="md:text-sm text-xs font-medium text-white/50">
              Working Days
            </span>

            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-semibold tracking-tight sm:text-4xl">
                12
              </span>

              <span className="text-sm text-white/40">days</span>
            </div>
          </div>
        </div>

        {/* Monthly Sales */}
        <div className="mt-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {monthlySales.map((item) => (
              <div key={item.month} className="min-w-0">
                {/* Month */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-white/50">
                    {item.month} : {item.amount}
                  </span>
                </div>

                {/* Progress */}
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="
                    h-full
                    rounded-full
                    bg-primary-lightgreen
                    transition-all
                    duration-700
                    ease-out
                     "
                    style={{
                      width: `${item.value}%`,
                      backgroundImage: `
                        repeating-linear-gradient(
                            -45deg,
                            rgba(31, 41, 55, 0.15) 0px,
                            rgba(31, 41, 55, 0.15) 8px,
                            transparent 8px,
                            transparent 16px
                        )
                        `,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </article>

      {/* card2 */}
      <article
        className="
          rounded-3xl
          border border-white/10
          bg-linear-to-br from-black/20 to-gray-800/20
          p-5 sm:p-6
          text-white
          backdrop-blur-sm overflow-hidden
        "
      >      <div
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
      /> <div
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
        <div>
          <div className="justify-between flex">
            <span className="text-xs font-medium text-white/50 border-b border-gray-600">
              Customer Favorites
            </span>
            <button className="cursor-pointer">
              <HiOutlineArrowLongRight
                className="border-gray-200 rounded-full bg-white/10 p-1 -rotate-45"
                size={22}
              />
            </button>
          </div>
          <div className="mt-2 translate-y-6 flex h-44 items-end gap-4 sm:gap-3">
            {topFoods.map((food, index) => (
              <div
                key={food.name}
                className="relative flex h-full flex-1 items-end justify-center"
              >
                {/* Bar + amount */}
                <div
                  className="relative w-full max-w-28"
                  style={{
                    height: `${food.value}%`,
                  }}
                >
                  {/* Amount */}
                  <span
                    className="
              absolute -top-5 left-1/2
              -translate-x-1/2
              whitespace-nowrap
              text-[10px] font-medium
              text-white/60
            "
                  >
                    {food.amount}
                  </span>

                  {/* Bar */}
                  <div
                    className={`
              relative h-full overflow-hidden rounded-t-2xl
              ${index === 0 ? "bg-primary-lightgreen" : "bg-gray-500/70"}
            `}
                  >
                    {/* Stripe texture */}
                    <div
                      className="
                absolute inset-0
                opacity-30
              "
                      style={{
                        backgroundImage: `
                  repeating-linear-gradient(
                    -45deg,
                    rgba(17, 24, 39, 0.2) 0px,
                    rgba(17, 24, 39, 0.2) 8px,
                    transparent 8px,
                    transparent 16px
                  )
                `,
                      }}
                    />

                    {/* Food name */}
                    <span
                      className="
                absolute bottom-3 left-1/2
                -translate-x-1/2
                flex-wrap
                text-[11px] font-semibold 
                text-white max-[350px]:bg-transparent bg-gray-500/20 rounded-2xl px-2 py-1
              "
                    >
                      {food.name}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </article>
    </section>
      <Filters />    
      <Orders />    
      <Footer />
      </>

  );
}
