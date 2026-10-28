import express from "express";

import {
  createTaxProfile,
  getTaxProfile,
  updateTaxProfile,
  verifyTaxProfile,
} from "../controllers/taxProfile.controller.js";

import { adminOnly, authenticate } from "../middlewares/auth.middleware.js";

import {
  createTaxProfileSchema,
  updateTaxProfileSchema,
} from "../validators/taxProfile.validator.js";

import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  validate(createTaxProfileSchema),
  createTaxProfile
);

router.get(
  "/",
  authenticate,
  getTaxProfile
);

router.patch(
  "/",
  authenticate,
  validate(updateTaxProfileSchema),
  updateTaxProfile
);

router.patch(
  "/admin/verify",
  adminOnly,
  verifyTaxProfile
);

export default router;