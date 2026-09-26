import { z } from "zod";


export const createOrderPaymentSchema =
  z.object({
    idempotencyKey: z
      .string()
      .min(10)
      .max(100),
  });