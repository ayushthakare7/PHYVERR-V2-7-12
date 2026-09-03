import { z } from "zod";

export const createServicePackageSchema = z
  .object({
    serviceId: z
      .string()
      .cuid(),

    type: z.enum([
      "BASIC",
      "STANDARD",
      "PREMIUM",
    ]),

    name: z
      .string()
      .trim()
      .min(2)
      .max(100),

    description: z
      .string()
      .trim()
      .max(500)
      .optional(),

    price: z
      .number()
      .positive(),

    deliveryDays: z
      .number()
      .int()
      .positive()
      .optional(),

    revisions: z
      .number()
      .int()
      .min(0)
      .optional(),

    features: z
      .any()
      .optional(),
  })
  .strict();