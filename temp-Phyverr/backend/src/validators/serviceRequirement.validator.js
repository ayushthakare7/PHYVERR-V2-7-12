import { z } from "zod";

const requirementTypes = [
  "SHORT_TEXT",
  "LONG_TEXT",
  "MCQ",
  "MULTIPLE_CHOICE",
  "NUMBER",
  "DATE",
  "BOOLEAN",
  "FILE",
  "IMAGE",
];

const optionSchema = z.object({
  value: z
    .string()
    .trim()
    .min(1, "Option value is required")
    .max(255, "Option value must not exceed 255 characters"),

  label: z
    .string()
    .trim()
    .min(1, "Option label is required")
    .max(255, "Option label must not exceed 255 characters"),

  sortOrder: z
    .number()
    .int()
    .min(0)
    .optional()
    .default(0),
});

export const createServiceRequirementSchema = z
  .object({
    question: z
      .string()
      .trim()
      .min(1, "Question is required")
      .max(1000, "Question must not exceed 1000 characters"),

    type: z.enum(requirementTypes),

    required: z
      .boolean()
      .optional()
      .default(true),

    sortOrder: z
      .number()
      .int()
      .min(0)
      .optional()
      .default(0),

    options: z
      .array(optionSchema)
      .optional(),
  })
  .superRefine((data, ctx) => {
    const requiresOptions =
      data.type === "MCQ" ||
      data.type === "MULTIPLE_CHOICE";

    if (requiresOptions) {
      if (!data.options || data.options.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options"],
          message:
            "At least 2 options are required for MCQ and MULTIPLE_CHOICE",
        });
      }
    }

    if (!requiresOptions && data.options !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["options"],
        message:
          "Options are only allowed for MCQ and MULTIPLE_CHOICE",
      });
    }

    if (data.options) {
      const values = data.options.map(
        (option) => option.value
      );

      if (new Set(values).size !== values.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options"],
          message: "Option values must be unique",
        });
      }
    }
  });

export const updateServiceRequirementSchema = z
  .object({
    question: z
      .string()
      .trim()
      .min(1, "Question is required")
      .max(1000, "Question must not exceed 1000 characters")
      .optional(),

    type: z
      .enum(requirementTypes)
      .optional(),

    required: z
      .boolean()
      .optional(),

    sortOrder: z
      .number()
      .int()
      .min(0)
      .optional(),

    options: z
      .array(optionSchema)
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.type === "MCQ" ||
      data.type === "MULTIPLE_CHOICE"
    ) {
      if (!data.options || data.options.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options"],
          message:
            "At least 2 options are required for MCQ and MULTIPLE_CHOICE",
        });
      }
    }

    if (
      data.type &&
      data.type !== "MCQ" &&
      data.type !== "MULTIPLE_CHOICE" &&
      data.options !== undefined
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["options"],
        message:
          "Options are only allowed for MCQ and MULTIPLE_CHOICE",
      });
    }

    if (data.options) {
      const values = data.options.map(
        (option) => option.value
      );

      if (new Set(values).size !== values.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options"],
          message: "Option values must be unique",
        });
      }
    }
  });