import { z } from "zod";
import { createLocationSchema } from "./location.validator.js";

export const createServiceSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3)
      .max(150),

    description: z
      .string()
      .trim()
      .min(20),

    categoryId: z
      .string()
      .cuid(),

    subcategoryId: z
      .string()
      .cuid(),

    serviceType: z.enum([
      "REMOTE",
      "PHYSICAL",
    ]),

    pricingType: z.enum([
      "FIXED",
      "VARIABLE",
      "INSPECTION",
    ]),

    revenueModel: z.enum([
      "COMMISSION",
      "SUBSCRIPTION",
    ]),

    subscriptionRequired: z
      .boolean()
      .optional()
      .default(false),

    metadata: z
      .array(
        z.object({
          fieldId: z.string().cuid(),
          value: z.any(),
        }).strict()
      )
      .optional()
      .default([]),

    location: createLocationSchema.optional(),

  })
  .superRefine((data, ctx) => {

    if (
      data.serviceType === "PHYSICAL" &&
      !data.location
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["location"],
        message:
          "Location is required for physical services",
      });
    }

    if (
      data.serviceType === "REMOTE" &&
      data.location
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["location"],
        message:
          "Location is not allowed for remote services",
      });
    }

  })
  .strict();