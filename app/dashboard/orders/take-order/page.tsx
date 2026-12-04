import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getAuthSession } from "@/lib/auth/GetAuthSession";
import { apiRequest } from "@/lib/api-client";


import { z } from "zod";

export const ProductSchema = z.object({
  _id: z.string(),
  name: z.string(),
  description: z.string().optional().nullable(),
  sellingPrice: z.number(),
  imageUrl: z.string().optional().nullable(),
  category: z.object({
    name: z.string(),
  }),
  isAvailable: z.boolean(),
  isActive: z.boolean(),
  sortOrder: z.number().optional(),
});

 const ProductsResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(ProductSchema),
});

export type Product = z.infer<typeof ProductSchema>;
const MOCK_PRODUCTS: Product[] = [
  {
    _id: "demo-1",
    name: "Masala Dosa",
    description: "Crispy dosa with potato masala",
    sellingPrice: 120,
    category: { name: "South Indian" },
    isAvailable: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    _id: "demo-2",
    name: "Plain Dosa",
    description: "Traditional crispy dosa",
    sellingPrice: 80,
    category: { name: "South Indian" },
    isAvailable: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    _id: "demo-3",
    name: "Idli Sambhar",
    description: "Steamed idli with sambhar",
    sellingPrice: 60,
    category: { name: "South Indian" },
    isAvailable: true,
    isActive: true,
    sortOrder: 3,
  },
  {
    _id: "demo-4",
    name: "Paneer Butter Masala",
    description: "Creamy paneer curry",
    sellingPrice: 220,
    category: { name: "Main Course" },
    isAvailable: true,
    isActive: true,
    sortOrder: 4,
  },
  {
    _id: "demo-5",
    name: "Veg Fried Rice",
    description: "Fried rice with fresh vegetables",
    sellingPrice: 150,
    category: { name: "Chinese" },
    isAvailable: true,
    isActive: true,
    sortOrder: 5,
  },
  {
    _id: "demo-6",
    name: "Veg Manchurian",
    description: "Vegetable balls in Manchurian sauce",
    sellingPrice: 170,
    category: { name: "Chinese" },
    isAvailable: true,
    isActive: true,
    sortOrder: 6,
  },
  {
    _id: "demo-7",
    name: "Margherita Pizza",
    description: "Classic cheese pizza",
    sellingPrice: 199,
    category: { name: "Pizza" },
    isAvailable: true,
    isActive: true,
    sortOrder: 7,
  },
  {
    _id: "demo-8",
    name: "Veg Burger",
    description: "Crispy vegetable burger",
    sellingPrice: 99,
    category: { name: "Fast Food" },
    isAvailable: true,
    isActive: true,
    sortOrder: 8,
  },
  {
    _id: "demo-9",
    name: "Cold Coffee",
    description: "Chilled creamy coffee",
    sellingPrice: 90,
    category: { name: "Beverages" },
    isAvailable: true,
    isActive: true,
    sortOrder: 9,
  },
  {
    _id: "demo-10",
    name: "Chocolate Brownie",
    description: "Warm chocolate brownie",
    sellingPrice: 110,
    category: { name: "Desserts" },
    isAvailable: true,
    isActive: true,
    sortOrder: 10,
  },
];




import TakeOrderClient from "@/components/TakeOrderClient";
import { DEMO_MODE_KEY } from "@/constants";

export default async function TakeOrderPage() {
  const cookieStore = await cookies();

  const isDemoMode =
    cookieStore.get(DEMO_MODE_KEY)?.value === "true";

  // DEMO MODE: absolutely no product API call.
  if (isDemoMode) {
    return (
      <TakeOrderClient
        initialProducts={MOCK_PRODUCTS}
        isDemoMode
      />
    );
  }

  // NORMAL MODE
  const session = await getAuthSession();

  if (!session) {
    redirect("/login");
  }

  let products: Product[] = [];

  try {
    const result = await apiRequest(
      `/api/shops/${session.membership.shopId}/products`,
      ProductsResponseSchema,
    );

    if (!result.success) {
      throw new Error("Unable to load products.");
    }

    products = result.data;
  } catch (error) {
    console.error("Products fetching failed:", error);
  }

  return (
    <TakeOrderClient
      initialProducts={products}
      isDemoMode={false}
    />
  );
}