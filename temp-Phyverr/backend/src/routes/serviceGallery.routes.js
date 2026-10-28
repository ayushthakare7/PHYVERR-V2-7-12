import express from "express";


import { galleryUpload } from "../middlewares/galleryUpload.middleware.js";

import {
  createGalleryItem,
  getServiceGallery,
  updateGalleryItem,
  deleteGalleryItem,
} from "../controllers/serviceGallery.controller.js";

import {
  createServiceGallerySchema,
  updateServiceGallerySchema,
} from "../validators/serviceGallery.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

/**
 * |--------------------------------------------------------------------------
 * | CREATE GALLERY ITEM
 * |--------------------------------------------------------------------------
 * |
 * | POST /services/:serviceId/gallery
 * |
 * | multipart/form-data
 * | file  → uploaded file
 * | title → optional
 * | sortOrder → optional
 * |
 */

router.post(
  "/:serviceId/gallery",
  authenticate,
  galleryUpload.single("file"),
  validate(createServiceGallerySchema),
  createGalleryItem
);

/**
 * |--------------------------------------------------------------------------
 * | GET SERVICE GALLERY
 * |--------------------------------------------------------------------------
 * |
 * | GET /services/:serviceId/gallery
 * |
 */

router.get(
  "/:serviceId/gallery",
  getServiceGallery
);

/**
 * |--------------------------------------------------------------------------
 * | UPDATE GALLERY ITEM
 * |--------------------------------------------------------------------------
 * |
 * | PATCH /services/:serviceId/gallery/:galleryId
 * |
 * | Only metadata is updated here.
 * | File replacement can be added separately later.
 * |
 */

router.patch(
  "/:serviceId/gallery/:galleryId",
  authenticate,
  validate(updateServiceGallerySchema),
  updateGalleryItem
);

/**
 * |--------------------------------------------------------------------------
 * | DELETE GALLERY ITEM
 * |--------------------------------------------------------------------------
 * |
 * | DELETE /services/:serviceId/gallery/:galleryId
 * |
 */

router.delete(
  "/:serviceId/gallery/:galleryId",
  authenticate,
  deleteGalleryItem
);

export default router;