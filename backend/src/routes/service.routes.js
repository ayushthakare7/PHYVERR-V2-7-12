import express from "express";

import {
    approveService,
 createService,
 getPublicServices,
 getPublicServiceById,
 getPendingServices,
 getServiceForAdmin,
 rejectService
} from "../controllers/service.controller.js";


import {
 createServiceSchema,
 rejectServiceSchema
} from "../validators/service.validator.js";


import {
 validate
} from "../middlewares/validate.middleware.js";


import {
    adminOnly,
 authenticate
} from "../middlewares/auth.middleware.js";


const router = express.Router();

// Public browsing routes must be registered before admin/dynamic routes.
router.get("/public", getPublicServices);
router.get("/public/:serviceId", getPublicServiceById);



router.post(
 "/",
 authenticate,
 validate(createServiceSchema),
 createService
);


// Admin: pending services
router.get(
  "/admin/services/pending",
  adminOnly,
  getPendingServices
);


// Admin: complete service details
router.get(
  "/admin/services/:serviceId",
  adminOnly,
  getServiceForAdmin
);


// Admin: approve service
router.post(
  "/admin/services/:serviceId/approve",
  adminOnly,
  approveService
);


// Admin: reject service
router.post(
  "/admin/services/:serviceId/reject",
  adminOnly,
  validate(rejectServiceSchema),
  rejectService
);



export default router;