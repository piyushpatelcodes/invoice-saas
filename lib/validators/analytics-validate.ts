
import { z } from "zod";

export const DateStringSchema = z.iso.date();

export const DailyAnalyticsQuerySchema = z
  .object({
    from: DateStringSchema,
    to: DateStringSchema,
  })
  .refine(
    (data) => data.from <= data.to,
    {
      message: "'from' must be before or equal to 'to'",
      path: ["from"],
    }
  )
  .refine(
    (data) => {
      const from = new Date(`${data.from}T00:00:00Z`);
      const to = new Date(`${data.to}T00:00:00Z`);

      const difference =
        (to.getTime() - from.getTime()) /
        (1000 * 60 * 60 * 24);

      return difference <= 365;
    },
    {
      message: "Maximum date range is 366 days",
      path: ["to"],
    }
  );
