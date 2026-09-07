import express from "express";

import {
  createAvailability,
  getServiceAvailability,
  updateAvailability,
  deleteAvailability,
} from "../controllers/serviceAvailability.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

import { validate } from "../middlewares/validate.middleware.js";

import {
  createServiceAvailabilitySchema,
  updateServiceAvailabilitySchema,
} from "../validators/serviceAvailability.validator.js";

const router = express.Router();


router.post(
  "/:serviceId/availability",
  authenticate,
  validate(createServiceAvailabilitySchema),
  createAvailability
);


router.get(
  "/:serviceId/availability",
  authenticate,
  getServiceAvailability
);

router.patch(
  "/:serviceId/availability/:availabilityId",
  authenticate,
  validate(updateServiceAvailabilitySchema),
  updateAvailability
);


router.delete(
  "/:serviceId/availability/:availabilityId",
  authenticate,
  deleteAvailability
);

export default router;