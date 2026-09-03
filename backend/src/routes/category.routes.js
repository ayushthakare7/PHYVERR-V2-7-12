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


const router = express.Router();



/**
 * Create Category
 */
router.post(
  "/",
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