import express from "express";

import {
  createCategory,
  getCategories,
  createSubcategory,
  getSubcategories
} from "../controllers/category.controller.js";


import {
  createCategorySchema,
  createSubcategorySchema
} from "../validators/category.validator.js";


import { validate } from "../middlewares/validate.middleware.js";
import { adminOnly } from "../middlewares/auth.middleware.js";


const router = express.Router();



/**
 * Create Category
 */
router.post(
  "/",
  adminOnly,
  validate(createCategorySchema),
  createCategory
);



/**
 * Get Categories
 */
router.get(
  "/",
  getCategories
);



/**
 * Create Subcategory
 */
router.post(
  "/subcategory",
  adminOnly,
  validate(createSubcategorySchema),
  createSubcategory
);



/**
 * Get Subcategories
 */
router.get(
  "/:categoryId/subcategory",
  getSubcategories
);



export default router;