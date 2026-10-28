import { z } from "zod";


const requirementAnswerSchema = z.object({
  requirementId: z.string().min(1),

  answer: z.any(),
});


export const createOrderValidator = z.object({
  packageId: z
    .string()
    .min(1, "Package ID is required"),

  scheduledAt: z
    .string()
    .datetime({
      message: "Invalid scheduledAt datetime",
    })
    .optional(),

  clientNotes: z
    .string()
    .trim()
    .max(
      2000,
      "Client notes cannot exceed 2000 characters"
    )
    .optional(),

//   answers: z
//     .array(requirementAnswerSchema)
//     .default([]),
});