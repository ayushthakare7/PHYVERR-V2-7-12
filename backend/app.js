import express from "express";

import authRoutes from "./src/routes/auth.routes.js";
import serviceProviderRoutes from "./src/routes/serviceProvider.routes.js";
import kycRoutes from "./src/routes/kyc.routes.js";
import taxProfileRoutes from "./src/routes/taxProfile.routes.js";

import { errorHandler } from "./src/middlewares/error.middleware.js";

const app = express();

app.use(express.json());

app.use("/api/service-providers/tax-profile",taxProfileRoutes);
app.use("/api/service-providers/kyc", kycRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/service-providers", serviceProviderRoutes);

app.use(errorHandler);

export default app;