import { z } from "zod";

export const createCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(100),

    slug: z
      .string()
      .trim()
      .min(2)
      .max(100),

    serviceType: z.enum([
      "REMOTE",
      "PHYSICAL",
    ]),

    description: z
      .string()
      .trim()
      .max(500)
      .optional(),
  })
  .strict();

export const createSubcategorySchema = z
  .object({
    categoryId: z
      .string()
      .cuid(),

    name: z
      .string()
      .trim()
      .min(2)
      .max(100),

    slug: z
      .string()
      .trim()
      .min(2)
      .max(100),
  })
  .strict();