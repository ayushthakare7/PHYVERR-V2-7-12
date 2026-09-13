import express from "express";

import {
createMetadataField,
getMetadataFields
}
from "../controllers/metadataField.controller.js";


import {
createMetadataFieldSchema
}
from "../validators/metadataField.validator.js";


import { validate }
from "../middlewares/validate.middleware.js";
import { adminOnly } from "../middlewares/auth.middleware.js";


const router = express.Router();



router.post(
"/",
adminOnly,
validate(createMetadataFieldSchema),
createMetadataField
);



router.get(
"/subcategory/:subcategoryId",
getMetadataFields
);



export default router;