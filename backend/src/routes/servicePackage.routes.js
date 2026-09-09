import express from "express";

import {
  createServicePackageSchema,
  updateServicePackageSchema,
} from "../validators/servicePackage.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createPackage, deletePackage, getPackages, updatePackage } from "../controllers/servicePackage.controller.js";


const router = express.Router();


/**
 * Create package
 */
router.post(
  "/:serviceId/packages",
  authenticate,
  validate(createServicePackageSchema),
  createPackage
);


/**
 * Get packages
 */
router.get(
  "/:serviceId/packages",
  getPackages
);


/**
 * Update package
 */
router.patch(
  "/:serviceId/packages/:packageId",
  authenticate,
  validate(updateServicePackageSchema),
  updatePackage
);


/**
 * Delete package
 */
router.delete(
  "/:serviceId/packages/:packageId",
  authenticate,
  deletePackage
);


export default router;