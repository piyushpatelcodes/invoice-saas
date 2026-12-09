import { z } from "zod";

export type ShopResponse = {
  success: boolean;
  data: Shop;
  user: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    joinedAt: string;
    lastLoginAt: string;
  };
};

export type Shop ={
 _id: string;
name:string;
phone:string;
email:string;
address:{
  addressLine1:string;
  addressLine2:string;
  city:string;
  state:string;
  postalCode:string;
  country:string;
}
currency:string;
timezone:string;
isActive:boolean;
updatedAt: string;
createdAt: string;


}



const PaymentBreakdownSchema = z.object({
  method: z.string(),
  amount: z.number(),
  count: z.number(),
});

const ProductBreakdownSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  quantitySold: z.number(),
  revenue: z.number(),
});

const DailyAnalyticsSchema = z.object({
  date: z.string(),
  totalSales: z.number(),
  totalOrders: z.number(),
  totalItemsSold: z.number(),
  totalDiscount: z.number(),
  totalTax: z.number(),

  paymentBreakdown: z.array(PaymentBreakdownSchema).default([]),
  productBreakdown: z.array(ProductBreakdownSchema).default([]),
});

export const AnalyticsResponseSchema = z.object({
  success: z.boolean(),

  data: z.object({
    shopId: z.string(),
    currency: z.string(),
    timezone: z.string(),

    from: z.string(),
    to: z.string(),

    totals: z.object({
      totalSales: z.number(),
      totalOrders: z.number(),
      totalItemsSold: z.number(),
      totalDiscount: z.number(),
      totalTax: z.number(),
    }),

    days: z.array(DailyAnalyticsSchema),
  }),
});

export type AnalyticsResponse = z.infer<
  typeof AnalyticsResponseSchema
>;