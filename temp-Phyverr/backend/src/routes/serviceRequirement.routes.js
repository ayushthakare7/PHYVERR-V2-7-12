import express from "express";

import {
  createRequirement,
  getServiceRequirements,
  updateRequirement,
  deleteRequirement,
} from "../controllers/serviceRequirement.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

import { validate } from "../middlewares/validate.middleware.js";

import {
  createServiceRequirementSchema,
  updateServiceRequirementSchema,
} from "../validators/serviceRequirement.validator.js";

const router = express.Router();

/**
 * |--------------------------------------------------------------------------|
 * | CREATE SERVICE REQUIREMENT
 * |--------------------------------------------------------------------------|
 */
router.post(
  "/:serviceId/requirements",
  authenticate,
  validate(createServiceRequirementSchema),
  createRequirement
);

/**
 * |--------------------------------------------------------------------------|
 * | GET SERVICE REQUIREMENTS
 * |--------------------------------------------------------------------------|
 */
router.get(
  "/:serviceId/requirements",
  authenticate,
  getServiceRequirements
);

/**
 * |--------------------------------------------------------------------------|
 * | UPDATE SERVICE REQUIREMENT
 * |--------------------------------------------------------------------------|
 */
router.patch(
  "/:serviceId/requirements/:requirementId",
  authenticate,
  validate(updateServiceRequirementSchema),
  updateRequirement
);

/**
 * |--------------------------------------------------------------------------|
 * | DELETE SERVICE REQUIREMENT
 * |--------------------------------------------------------------------------|
 */
router.delete(
  "/:serviceId/requirements/:requirementId",
  authenticate,
  deleteRequirement
);

export default router;