import express from "express";

import {
  createOrder,
  getOrder,
} from "../controllers/order.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

import { validate } from "../middlewares/validate.middleware.js";
import { createOrderValidator } from "../validators/order.validator.js";



const router = express.Router();

/**
 * Create booking/order
 *
 * POST /api/services/:serviceId/book
 */
router.post(
  "/services/:serviceId/book",
  authenticate,
  validate(createOrderValidator),
  createOrder
);


/**
 * Get client's order
 *
 * GET /api/orders/:orderId
 */
router.get(
  "/:orderId",
  authenticate,
  getOrder
);

export default router;