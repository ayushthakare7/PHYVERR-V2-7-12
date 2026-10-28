import { z } from "zod";

export const createLocationSchema = z.object({
  locationName: z
    .string()
    .trim()
    .max(200)
    .optional(),

  addressLine1: z
    .string()
    .trim()
    .max(300)
    .optional(),

  addressLine2: z
    .string()
    .trim()
    .max(300)
    .optional(),

  city: z
    .string()
    .trim()
    .max(100)
    .optional(),

  state: z
    .string()
    .trim()
    .max(100)
    .optional(),

  postalCode: z
    .string()
    .trim()
    .max(20)
    .optional(),

  country: z
    .string()
    .trim()
    .max(100)
    .default("India"),

  serviceRadiusKm: z
    .number()
    .positive()
    .max(500),
});