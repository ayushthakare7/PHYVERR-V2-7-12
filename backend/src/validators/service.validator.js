import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .optional();

  export const createServiceSchema = z
.object({

title: z
.string()
.trim()
.min(3)
.max(150),


description: z
.string()
.trim()
.min(20),


categoryId: z
.string()
.cuid(),


subcategoryId: z
.string()
.cuid(),



serviceType: z.enum([
"REMOTE",
"PHYSICAL"
]),


pricingType: z.enum([
"FIXED",
"VARIABLE",
"INSPECTION"
]),



subscriptionRequired: z
.boolean()
.optional()
.default(false),



metadata:z
.array(
 z.object({

   fieldId:z
   .string()
   .cuid(),


   value:z.any()

 })
)
.optional()
.default([])



})
.strict();