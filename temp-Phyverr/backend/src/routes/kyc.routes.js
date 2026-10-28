import express from "express";

import {
  createKyc,
  getKyc,
  updateKyc,
  getKycStatus,
  verifyKyc,
} from "../controllers/kyc.controller.js";

import { adminOnly, authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", authenticate, createKyc);

router.get("/", authenticate, getKyc);

router.patch("/", authenticate, updateKyc);

router.get("/status", authenticate, getKycStatus);

router.patch("/admin/verify", adminOnly, verifyKyc);

export default router;