import express from "express";

import {authenticate} from "../middlewares/auth.middleware.js";

import {
  publishService,
} from "../controllers/servicePublish.controller.js";

const router = express.Router();

router.post(
  "/:serviceId/publish",
  authenticate,
  publishService
);

export default router;