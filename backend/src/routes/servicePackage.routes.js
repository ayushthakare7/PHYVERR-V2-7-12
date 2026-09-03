import express from "express";

import {
createPackage,
getPackages
}
from "../controllers/servicePackage.controller.js";


import {
createServicePackageSchema
}
from "../validators/servicePackage.validator.js";


import {
validate
}
from "../middlewares/validate.middleware.js";


const router = express.Router();



router.post(
"/",
validate(createServicePackageSchema),
createPackage
);



router.get(
"/service/:serviceId",
getPackages
);



export default router;