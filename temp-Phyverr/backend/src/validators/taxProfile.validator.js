import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .min(1)
  .optional();

export const createTaxProfileSchema = z.object({
  gstRegistered: z.boolean().default(false),

  gstin: z
    .string()
    .trim()
    .min(15, "GSTIN must be 15 characters")
    .max(15, "GSTIN must be 15 characters")
    .optional(),

  legalBusinessName: optionalString,

  businessType: optionalString,

  state: optionalString,

  country: optionalString,
});

export const updateTaxProfileSchema = z.object({
  gstRegistered: z.boolean().optional(),

  gstin: z
    .string()
    .trim()
    .min(15, "GSTIN must be 15 characters")
    .max(15, "GSTIN must be 15 characters")
    .optional(),

  legalBusinessName: optionalString,

  businessType: optionalString,

  state: optionalString,

  country: optionalString,
});