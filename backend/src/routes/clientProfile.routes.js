import express from "express";

import * as clientProfileController
  from "../controllers/clientProfile.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

import { validate } from "../middlewares/validate.middleware.js";

import {
  createClientProfileSchema,
  updateClientProfileSchema,
  clientLocationSchema,
} from "../validators/clientProfile.validator.js";
import { deleteClientLocation } from "../services/clientProfile.service.js";

const router = express.Router();

/**
 * Client profile
 */

router.post(
  "/",
  authenticate,
  validate(createClientProfileSchema),
  clientProfileController.createClientProfile
);

router.get(
  "/",
  authenticate,
  clientProfileController.getClientProfile
);

router.patch(
  "/",
  authenticate,
  validate(updateClientProfileSchema),
  clientProfileController.updateClientProfile
);

/**
 * Client location
 */

router.put(
  "/location",
  authenticate,
  validate(clientLocationSchema),
  clientProfileController.upsertClientLocation
);

router.get(
  "/location",
  authenticate,
  clientProfileController.getClientLocation
);

router.delete(
  "/location",
  authenticate,
  clientProfileController.deleteClientLocation
);


export default router;