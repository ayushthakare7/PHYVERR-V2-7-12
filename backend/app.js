import express from "express";
import cors from "cors";

import authRoutes from "./src/routes/auth.routes.js";
import serviceProviderRoutes from "./src/routes/serviceProvider.routes.js";
import kycRoutes from "./src/routes/kyc.routes.js";
import taxProfileRoutes from "./src/routes/taxProfile.routes.js";
import categoryRoutes from "./src/routes/category.routes.js";
import metadataFieldRoutes from "./src/routes/metadataField.routes.js";
import serviceRoutes from "./src/routes/service.routes.js";
import serviceAvailabilityRoutes from "./src/routes/serviceAvailability.routes.js";
import serviceRequirementRoutes from "./src/routes/serviceRequirement.routes.js";
import servicePackageRoutes from "./src/routes/servicePackage.routes.js";
import serviceGalleryRoutes from "./src/routes/serviceGallery.routes.js";
import servicePublishRoutes from "./src/routes/servicePublish.routes.js";
import paymentRoutes from "./src/routes/payment.routes.js";
import clientProfileRoutes from "./src/routes/clientProfile.routes.js";
import orderRoutes from "./src/routes/order.routes.js";

  
  
  import { errorHandler } from "./src/middlewares/error.middleware.js";
  
  
  
  const app = express();

  // Allow the separate Vite/React frontend to call this API in development.
  // Set FRONTEND_URL to the deployed frontend origin in production.
  app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }));
  
  app.use(
  express.json({
    verify: (
      req,
      res,
      buffer
    ) => {
      req.rawBody =
        buffer.toString("utf8");
    },
  })
);
  
  app.use("/api/auth", authRoutes);

  app.use("/api/service-providers/tax-profile",taxProfileRoutes);
  app.use("/api/service-providers/kyc", kycRoutes);
  app.use("/api/service-providers", serviceProviderRoutes);

  app.use("/api/categories",categoryRoutes);
  app.use(
      "/api/services",
      serviceRoutes
    );
    app.use(
        "/api/metadata-fields",
        metadataFieldRoutes
    );
    app.use(
        "/api/services/availability",
        serviceAvailabilityRoutes,
    );
    app.use(
        "/api/services/requirements",
        serviceRequirementRoutes,
    );
    app.use(
      "/api/services/packages",
      servicePackageRoutes
    );
    app.use("/api/services/gallery", serviceGalleryRoutes);
    app.use("/api/services/publish", servicePublishRoutes);
    app.use(
  "/api/payments",
  paymentRoutes
); 

app.use(
  "/api/client-profile",
  clientProfileRoutes
);

app.use("/api/order", orderRoutes);

app.use(errorHandler);

export default app;