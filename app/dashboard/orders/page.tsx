import OrdersTable, { Order } from "@/components/AllOrdersTablecopy";
import Filters from "@/components/Filters";
import { DEMO_MODE_KEY } from "@/constants";
import { cookies } from "next/headers";
import { createReceiptQr } from "@/lib/GenerateQrCode";
import { apiRequest } from "@/lib/api-client";
import { z } from "zod";
import { requireUser } from "@/lib/auth/require-auth";
import { toast } from "@yusufceng1z/ding";
import Image from "next/image";

// mock data
const mockorders: Order[] = [
  {
    _id: "dfdasdadadad",
    customer: {
      name: "Rahul Sharma",
      phone: "9876543210",
    },
    items: [
      {
        productId: "1",
        productName: "Paneer Tikka Roll",
        quantity: 2,
        unitPrice: 120,
        total: 240,
      },
      {
        productId: "2",
        productName: "Masala Fries",
        quantity: 1,
        unitPrice: 80,
        total: 80,
      },
      {
        productId: "3",
        productName: "Cold Coffee",
        quantity: 2,
        unitPrice: 90,
        total: 180,
      },
    ],
    amount: 500,
    paymentMethod: "upi",
    paymentStatus: "paid",
    status: "completed",
    createdAt: "2026-09-02T14:15:00",
    createdBy: "Admin",
    orderNumber: 1001,
    tax: 0,
    discount: 0,
    subtotal: 500,
    total: 500,
  },

  {
    _id: "gsgwtgwgswgswg",
    customer: {
      name: "Priya Verma",
      phone: "9876543211",
    },
    items: [
      {
        productId: "4",
        productName: "Veg Cheese Burger",
        quantity: 1,
        unitPrice: 150,
        total: 150,
      },
      {
        productId: "5",
        productName: "Peri Peri Fries",
        quantity: 1,
        unitPrice: 100,
        total: 100,
      },
    ],
    amount: 250,
    paymentMethod: "upi",
    paymentStatus: "paid",
    status: "pending",
    createdAt: "2026-09-02T13:48:00",
    createdBy: "Admin",
    orderNumber: 1002,
    tax: 0,
    discount: 0,
    subtotal: 250,
    total: 250,
  },

  {
    _id: "fesgfsgs",
    customer: {
      name: "Amit Singh",
      phone: "9876543212",
    },
    items: [
      {
        productId: "6",
        productName: "Chicken Cheese Burger",
        quantity: 2,
        unitPrice: 180,
        total: 360,
      },
      {
        productId: "7",
        productName: "Chicken Momos",
        quantity: 1,
        unitPrice: 140,
        total: 140,
      },
      {
        productId: "8",
        productName: "Lemon Soda",
        quantity: 2,
        unitPrice: 60,
        total: 120,
      },
    ],
    amount: 620,
    paymentMethod: "cash",
    paymentStatus: "pending",
    status: "completed",
    createdAt: "2026-09-02T13:20:00",
    createdBy: "Admin",
    orderNumber: 1003,
    tax: 0,
    discount: 0,
    subtotal: 620,
    total: 620,
  },

  {
    _id: "dsgdsgsgag",
    customer: {
      name: "Neha Patel",
      phone: "9876543213",
    },
    items: [
      {
        productId: "9",
        productName: "Aloo Tikki Burger",
        quantity: 1,
        unitPrice: 100,
        total: 100,
      },
      {
        productId: "10",
        productName: "Masala Chai",
        quantity: 2,
        unitPrice: 40,
        total: 80,
      },
    ],
    amount: 180,
    paymentMethod: "cash",
    paymentStatus: "paid",
    status: "completed",
    createdAt: "2026-09-02T12:55:00",
    createdBy: "Admin",
    orderNumber: 1004,
    tax: 0,
    discount: 0,
    subtotal: 180,
    total: 180,
  },

  {
    _id: "dfsfdsfdsfsfs",
    customer: {
      name: "Vikas Gupta",
      phone: "9876543214",
    },
    items: [
      {
        productId: "11",
        productName: "Paneer Momos",
        quantity: 2,
        unitPrice: 120,
        total: 240,
      },
      {
        productId: "12",
        productName: "Veg Spring Roll",
        quantity: 1,
        unitPrice: 90,
        total: 90,
      },
      {
        productId: "13",
        productName: "Mango Lassi",
        quantity: 1,
        unitPrice: 80,
        total: 80,
      },
    ],
    amount: 410,
    paymentMethod: "upi",
    paymentStatus: "failed",
    status: "cancelled",
    createdAt: "2026-09-02T12:32:00",
    createdBy: "Admin",
    orderNumber: 1005,
    tax: 0,
    discount: 0,
    subtotal: 410,
    total: 410,
  },
];

const OrdersResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.array(
    z
      .object({
        _id: z.string(),
      })
      .passthrough(),
  ),
  pagination: z.object({
    currentPage: z.number(),
    limit: z.number(),
    totalOrders: z.number(),
    totalPages: z.number(),
    hasNextPage: z.boolean(),
    hasPrevPage: z.boolean(),
  }),
});

export default async function AllOrdersPage() {
  const user = await requireUser();
  const receiptId = "RCP-03112003";
  const cookieStore = await cookies();
  const isDemoMode = cookieStore.get(DEMO_MODE_KEY)?.value === "true";
  const [qrResult, ordersResult] = await Promise.allSettled([
    createReceiptQr(receiptId),

    isDemoMode
      ? Promise.resolve(mockorders)
      : apiRequest("/api/orders?page=1&limit=10", OrdersResponseSchema, {
          method: "GET",
          cache: "no-store",
        }).then((response) => response.data as Order[]),
  ]);

  const qrdata = qrResult.status === "fulfilled" ? qrResult.value : null;

  const orders = ordersResult.status === "fulfilled" ? ordersResult.value : [];

  const ordersError =
    ordersResult.status === "rejected"
      ? ordersResult.reason instanceof Error
        ? ordersResult.reason.message
        : "Unable to load orders."
      : null;

  return (
    <div>
      {ordersError && (
        <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {ordersError}
        </div>
      )}

      <main className="w-full">
        <Filters visible={["search", "status", "price", "dateRange"]} />

        {/* <OrdersTable receiptId={receiptId} qrDataUrl={qrdata?.qrDataUrl}/> */}
        {orders.length === 0 && !ordersError ? (
          <p>No orders found.</p>
        ) : (
          <OrdersTable data={orders} qrDataUrl={qrdata?.qrDataUrl} />
        )}
      </main>
    </div>
  );
}
