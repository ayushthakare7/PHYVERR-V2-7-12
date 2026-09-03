import { z } from "zod";

export const createMetadataFieldSchema = z
  .object({
    subcategoryId: z
      .string()
      .cuid(),

    key: z
      .string()
      .trim()
      .min(2)
      .max(100),

    label: z
      .string()
      .trim()
      .min(2)
      .max(100),

    type: z.enum([
  "SHORT_TEXT",
  "LONG_TEXT",
  "MCQ",
  "MULTIPLE_CHOICE",
  "NUMBER",
  "DATE",
  "BOOLEAN",
  "FILE",
  "IMAGE"
]),

    required: z
      .boolean()
      .optional()
      .default(false),

    options: z
      .any()
      .optional(),
  })
  .strict();