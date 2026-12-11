const mockmonthlySales = [
  { month: "May", value: 62, amount: "₹32k" },
  { month: "Jun", value: 78, amount: "₹41k" },
  { month: "Jul", value: 54, amount: "₹28k" },
  { month: "Aug", value: 92, amount: "₹52k" },
];

const mocktopFoods = [
  {
    name: "Double Chocolate Waffle",
    amount: "₹12,500",
    value: 100,
    quantity: 100,
  },
  {
    name: "Cold Coffee",
    amount: "₹9,800",
    value: 78,
    quantity: 78,
  },
  {
    name: "Sandwhich",
    amount: "₹7,200",
    value: 58,
    quantity: 58,
  },
];

const mockAnalytics: AnalyticsResponse = {
  success: true,

  data: {
    shopId: "demo-shop",
    currency: "INR",
    timezone: "Asia/Kolkata",

    from: "2026-01-01",
    to: "2026-12-08",

    totals: {
      totalSales: 4500,
      totalOrders: 25,
      totalItemsSold: 40,
      totalDiscount: 0,
      totalTax: 0,
    },

    days: [
      {
        date: "2026-12-08",
        totalSales: 1680,
        totalOrders: 5,
        totalItemsSold: 10,
        totalDiscount: 0,
        totalTax: 0,

        paymentBreakdown: [
          {
            method: "cash",
            amount: 1000,
            count: 5,
          },
        ],

        productBreakdown: [
          {
            productId: "1",
            productName: "Double Chocolate Waffle",
            quantitySold: 5,
            revenue: 2500,
          },
          {
            productId: "2",
            productName: "Cold Coffee",
            quantitySold: 8,
            revenue: 1500,
          },
        ],
      },
      {
        date: "2026-12-01",
        totalSales: 1680,
        totalOrders: 5,
        totalItemsSold: 10,
        totalDiscount: 0,
        totalTax: 0,

        paymentBreakdown: [
          {
            method: "cash",
            amount: 1000,
            count: 5,
          },
        ],

        productBreakdown: [
          {
            productId: "1",
            productName: "Double Chocolate Waffle",
            quantitySold: 5,
            revenue: 2500,
          },
          {
            productId: "2",
            productName: "Cold Coffee",
            quantitySold: 8,
            revenue: 1500,
          },
          {
            productId: "3",
            productName: "Sandwich",
            quantitySold: 8,
            revenue: 1500,
          },
        ],
      },
    ],
  },
};

const CURRENCY_FORMATTER = (currency: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });

import { HiOutlineArrowLongRight } from "react-icons/hi2";
import Filters from "@/components/Filters";
import Orders from "@/components/Orders";
import Footer from "@/components/Footer";
import { cookies } from "next/headers";
import { DEMO_MODE_KEY } from "@/constants";
import { getBusinessDate } from "@/lib/analytics/business-date";
import { apiRequest } from "@/lib/api-client";
import { AnalyticsResponse, AnalyticsResponseSchema } from "@/types/shop";
import AuthRedirectToast from "@/components/auth_components/authRedirectToast";

export default async function DashboardPage() {
  const cookieStore = await cookies();

  const isDemoMode = cookieStore.get(DEMO_MODE_KEY)?.value === "true";

  const today = getBusinessDate(new Date(), "Asia/Kolkata");
  const year = today.slice(0, 4);
  const currentMonth = today.slice(0, 7);

  const from = `${year}-01-01`;

  const analytics = await (async () => {
    try {
      if (isDemoMode) {
        return mockAnalytics;
      }

      return await apiRequest(
        `/api/analytics?from=${from}&to=${today}`,
        AnalyticsResponseSchema,
        {
          method: "GET",
          cache: "no-store",
        },
      );
    } catch (error) {
      console.log("🚀 ~ DashboardPage ~ error:", error);

      return null;
    }
  })();

  const data = analytics?.data;

  const days = data?.days ?? [];

  const currency = data?.currency ?? "INR";

  const formatMoney = CURRENCY_FORMATTER(currency).format;

  // Today's analytics
  const todayData = days.find((day) => day.date === today);

  const todaySales = todayData?.totalSales ?? 0;

  // Current month analytics
  const currentMonthDays = days.filter((day) =>
    day.date.startsWith(currentMonth),
  );

  const monthlySales = currentMonthDays.reduce(
    (sum, day) => sum + day.totalSales,
    0,
  );

  const workingDays = currentMonthDays.filter(
    (day) => day.totalOrders > 0,
  ).length;

  // Monthly sales chart (January to current month)
  const monthlyTotals = new Map<string, number>();

  for (const day of days) {
    const month = day.date.slice(0, 7);

    monthlyTotals.set(month, (monthlyTotals.get(month) ?? 0) + day.totalSales);
  }

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const currentMonthIndex = Number(today.slice(5, 7)) - 1;

  const monthlySalesChart = monthNames
    .slice(0, currentMonthIndex + 1)
    .map((month, index) => {
      const key = `${year}-${String(index + 1).padStart(2, "0")}`;

      return {
        month,
        value: monthlyTotals.get(key) ?? 0,
        amount: formatMoney(monthlyTotals.get(key) ?? 0),
      };
    });
  console.log("🚀 ~ DashboardPage ~ monthlySalesChart:", monthlySalesChart);

  const maxMonthlySales = Math.max(
    ...monthlySalesChart.map((item) => item.value),
    1,
  );
  console.log("🚀 ~ DashboardPage ~ maxMonthlySales:", maxMonthlySales);

  // Customer favorites: current month, ranked by revenue
  const productMap = new Map<
    string,
    {
      name: string;
      revenue: number;
      quantity: number;
    }
  >();

  for (const day of currentMonthDays) {
    for (const product of day.productBreakdown) {
      const existing = productMap.get(product.productId);

      if (existing) {
        existing.revenue += product.revenue;
        existing.quantity += product.quantitySold;
      } else {
        productMap.set(product.productId, {
          name: product.productName,
          revenue: product.revenue,
          quantity: product.quantitySold,
        });
      }
    }
  }

  const topFoods = Array.from(productMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 3)
    .map((food, index, array) => ({
      name: food.name,
      amount: formatMoney(food.revenue),
      quantity: food.quantity,
      value:
        array[0].revenue > 0
          ? Math.max(10, Math.round((food.revenue / array[0].revenue) * 100))
          : 0,
    }));
  console.log("🚀 ~ DashboardPage ~ topFoods:", topFoods)

  return (
    <>
    <AuthRedirectToast />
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
                  {todaySales}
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
                  {monthlySales}
                </span>
              </div>
            </div>

            {/* Working Days */}
            <div className="min-w-0">
              <span className="md:text-sm text-xs font-medium text-white/50">
                Working Days ({currentMonth})
              </span>

              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-semibold tracking-tight sm:text-4xl">
                  {workingDays}
                </span>

                <span className="text-sm text-white/40">days</span>
              </div>
            </div>
          </div>

          {/* Monthly Sales */}
          <div className="mt-12">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {(!isDemoMode
                ? monthlySalesChart.slice(
                    currentMonthIndex - 3,
                    currentMonthIndex + 1,
                  )
                : mockmonthlySales
              ).map((item) => (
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
                        width: isDemoMode ? item.value : `${(item.value / maxMonthlySales) * 100}%`,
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
        >
          {" "}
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
          />{" "}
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
              {(isDemoMode ? mocktopFoods : topFoods).length === 0 ? (
                <p className="text-sm text-white/50">
                  No product sales this month yet.
                </p>
              ) : (
                (isDemoMode ? mocktopFoods : topFoods).map((food, index) => (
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
    flex items-center
    gap-1 sm:gap-2
    text-[8px] sm:text-[10px]
    font-medium
  "
>
  <span className="text-emerald-400">
    Cost: {food.amount}
  </span>

  <span className="text-white/30">|</span>

  <span className="text-gray-400">
    Qty: {food.quantity}
  </span>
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
                ))
              )}
            </div>
          </div>
        </article>
      </section>
      {/* <Filters /> */}
      <Orders isDemoMode={isDemoMode} />
      <Footer />
    </>
  );
}
