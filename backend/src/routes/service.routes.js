import express from "express";

import {
 createService
} from "../controllers/service.controller.js";


import {
 createServiceSchema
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



export default router;