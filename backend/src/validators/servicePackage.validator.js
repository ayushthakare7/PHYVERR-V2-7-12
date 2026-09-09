import { z } from "zod";


/**
 * Create service package
 */
export const createServicePackageSchema = z
  .object({

    type: z.enum([
      "BASIC",
      "STANDARD",
      "PREMIUM",
    ]),

    name: z.string().trim().max(200),

    description: z
      .string()
      .trim()
      .max(2000)
      .optional(),

    price: z.coerce
      .number()
      .positive(),

    deliveryTime: z.coerce
      .number()
      .int()
      .positive(),

    deliveryTimeUnit: z.enum([
      "HOURS",
      "DAYS",
      "WEEKS",
    ]),

    revisions: z.coerce
      .number()
      .int()
      .min(0)
      .optional(),

    isActive: z
      .boolean()
      .default(true),
  })
  .strict();


/**
 * Update service package
 */
export const updateServicePackageSchema = z
  .object({
    type: z
      .enum([
        "BASIC",
        "STANDARD",
        "PREMIUM",
      ])
      .optional(),

    name: z.string().trim().max(200),

    description: z
      .string()
      .trim()
      .max(2000)
      .optional(),

    price: z.coerce
      .number()
      .positive()
      .optional(),

    deliveryTime: z.coerce
      .number()
      .int()
      .positive()
      .optional(),

    deliveryTimeUnit: z
      .enum([
        "HOURS",
        "DAYS",
        "WEEKS",
      ])
      .optional(),

    revisions: z.coerce
      .number()
      .int()
      .min(0)
      .optional(),

    isActive: z
      .boolean()
      .optional(),
  })
  .strict();