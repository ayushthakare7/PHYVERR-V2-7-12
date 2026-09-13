import express from "express";

import {
    approveService,
 createService,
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
 authenticate
} from "../middlewares/auth.middleware.js";


const router = express.Router();



router.post(
 "/",
 authenticate,
 validate(createServiceSchema),
 createService
);


// Admin: pending services
router.get(
  "/admin/services/pending",
  authenticate,
  getPendingServices
);


// Admin: complete service details
router.get(
  "/admin/services/:serviceId",
  authenticate,
  getServiceForAdmin
);


// Admin: approve service
router.post(
  "/admin/services/:serviceId/approve",
  authenticate,
  approveService
);


// Admin: reject service
router.post(
  "/admin/services/:serviceId/reject",
  authenticate,
  validate(rejectServiceSchema),
  rejectService
);



export default router;