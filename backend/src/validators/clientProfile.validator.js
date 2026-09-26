import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .optional()
  .nullable();

/**
 * Create client profile
 */
export const createClientProfileSchema = z.object({
  firstName: optionalString,

  lastName: optionalString,

  profileImage: optionalString,

  bio: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .nullable(),

  gender: z
    .enum([
      "MALE",
      "FEMALE",
      "OTHER",
      "PREFER_NOT_TO_SAY",
    ])
    .optional(),

  city: optionalString,

  state: optionalString,

  country: z
    .string()
    .trim()
    .max(100)
    .optional()
    .nullable(),
});

/**
 * Update client profile
 */
export const updateClientProfileSchema =
  createClientProfileSchema.partial();

/**
 * Client location
 */
export const clientLocationSchema = z.object({
  locationName: optionalString,

  addressLine1: optionalString,

  addressLine2: optionalString,

  city: optionalString,

  state: optionalString,

  postalCode: optionalString,

  country: z
    .string()
    .trim()
    .max(100)
    .optional()
    .nullable(),

  latitude: z.coerce
    .number()
    .min(-90)
    .max(90),

  longitude: z.coerce
    .number()
    .min(-180)
    .max(180),
});