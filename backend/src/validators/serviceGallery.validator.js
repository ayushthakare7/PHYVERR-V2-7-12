import { z } from "zod";

/**
 * |--------------------------------------------------------------------------
 * | CREATE SERVICE GALLERY
 * |--------------------------------------------------------------------------
 */

export const createServiceGallerySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title cannot be empty")
    .max(150, "Title cannot exceed 150 characters")
    .optional(),

  sortOrder: z
    .number()
    .int()
    .min(0, "Sort order cannot be negative")
    .optional(),
});

/**
 * |--------------------------------------------------------------------------
 * | UPDATE SERVICE GALLERY
 * |--------------------------------------------------------------------------
 */

export const updateServiceGallerySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title cannot be empty")
    .max(150, "Title cannot exceed 150 characters")
    .optional(),

  sortOrder: z
    .number()
    .int()
    .min(0, "Sort order cannot be negative")
    .optional(),
});