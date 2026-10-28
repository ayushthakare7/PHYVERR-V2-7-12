import express from "express";

import {
  createProviderProfile,
  getProviderProfile,
  updateProviderProfile,
  getProviderDashboard,
} from "../controllers/serviceProvider.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";
import {
  createServiceProviderSchema,
  updateServiceProviderSchema,
} from "../validators/serviceProvider.validator.js";

import { validate } from "../middlewares/validate.middleware.js";
import { uploadImage } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.post(
  "/profile",
  authenticate,
  uploadImage.single("profileImage"),
  validate(createServiceProviderSchema),
  createProviderProfile
);

router.get(
  "/profile",
  authenticate,
  getProviderProfile
);

router.patch(
  "/profile",
  authenticate,
  validate(updateServiceProviderSchema),
  updateProviderProfile
);

router.get(
  "/dashboard",
  authenticate,
  getProviderDashboard
);

export default router;