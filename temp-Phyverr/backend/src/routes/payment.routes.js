import express from "express";

import {
  createOrderPayment,
  getPayment,
  cashfreeWebhook,
  verifyPayment,
} from "../controllers/payment.controller.js";


import { validate }
  from "../middlewares/validate.middleware.js";

import {
  createOrderPaymentSchema,
} from "../validators/payment.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js";


const router =
  express.Router();


/**
 * Create payment for order
 */
router.post(
  "/order/:orderId/create",

  authenticate,

  validate(
    createOrderPaymentSchema
  ),

  createOrderPayment
);


/**
 * Get payment status
 */
router.get(
  "/:paymentId",

  authenticate,

  getPayment
);


/**
 * Cashfree webhook
 *
 * IMPORTANT:
 * No authenticate middleware.
 */
router.post(
  "/webhook",

  cashfreeWebhook
);

router.get(
  "/:paymentId/verify",
  authenticate,
  verifyPayment
);


export default router;