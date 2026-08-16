import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .min(1)
  .optional();

export const createServiceProviderSchema = z.object({
  displayName: optionalString,

  title: optionalString,

  bio: z
    .string()
    .trim()
    .max(2000)
    .optional(),

  profileImage: z
    .string()
    .trim()
    .url()
    .optional(),

  gender: optionalString,
});

export const updateServiceProviderSchema = z
  .object({
    displayName: optionalString,

    title: optionalString,

    bio: z
      .string()
      .trim()
      .max(2000)
      .optional(),

    profileImage: z
      .string()
      .trim()
      .url()
      .optional(),

    gender: optionalString,
  })
  .strict();