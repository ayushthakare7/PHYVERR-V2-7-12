import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const createServiceAvailabilitySchema = z
  .object({
    type: z.enum(["ALWAYS", "SCHEDULED", "ON_REQUEST"]),

    dayOfWeek: z
      .number()
      .int()
      .min(0, "dayOfWeek must be between 0 and 6")
      .max(6, "dayOfWeek must be between 0 and 6")
      .optional(),

    startTime: z
      .string()
      .regex(timeRegex, "startTime must be in HH:mm format")
      .optional(),

    endTime: z
      .string()
      .regex(timeRegex, "endTime must be in HH:mm format")
      .optional(),

    isAvailable: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "SCHEDULED") {
      if (data.dayOfWeek === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["dayOfWeek"],
          message: "dayOfWeek is required for scheduled availability",
        });
      }

      if (!data.startTime) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["startTime"],
          message: "startTime is required for scheduled availability",
        });
      }

      if (!data.endTime) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endTime"],
          message: "endTime is required for scheduled availability",
        });
      }

      if (data.startTime && data.endTime) {
        if (data.startTime >= data.endTime) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["endTime"],
            message: "endTime must be after startTime",
          });
        }
      }
    }

    if (data.type === "ALWAYS" || data.type === "ON_REQUEST") {
      if (data.dayOfWeek !== undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["dayOfWeek"],
          message: `dayOfWeek is not allowed for ${data.type} availability`,
        });
      }

      if (data.startTime !== undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["startTime"],
          message: `startTime is not allowed for ${data.type} availability`,
        });
      }

      if (data.endTime !== undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endTime"],
          message: `endTime is not allowed for ${data.type} availability`,
        });
      }
    }
  });

export const updateServiceAvailabilitySchema = z
  .object({
    type: z.enum(["ALWAYS", "SCHEDULED", "ON_REQUEST"]).optional(),

    dayOfWeek: z
      .number()
      .int()
      .min(0)
      .max(6)
      .optional(),

    startTime: z
      .string()
      .regex(timeRegex, "startTime must be in HH:mm format")
      .optional(),

    endTime: z
      .string()
      .regex(timeRegex, "endTime must be in HH:mm format")
      .optional(),

    isAvailable: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.startTime && data.endTime) {
        return data.startTime < data.endTime;
      }

      return true;
    },
    {
      path: ["endTime"],
      message: "endTime must be after startTime",
    }
  );