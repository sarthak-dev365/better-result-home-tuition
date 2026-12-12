
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import { env } from "./config/env.js";
import { pool } from "./config/db.js";

import { publicRoutes } from "./modules/public.routes.js";
import { businessSettingsRoutes } from "./modules/business-settings.routes.js";
import { paymentRoutes } from "./modules/payment.routes.js";
import { adminRoutes } from "./modules/admin.routes.js";

import { notFound, errorHandler } from "./middleware/errors.js";

const app = express();

app.disable("x-powered-by");

// Production reverse proxy configuration
if (env.nodeEnv === "production") {
  app.set("trust proxy", 1);
}

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || env.frontendUrls.includes(origin)) {
        return cb(null, true);
      }

      return cb(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  })
);

// Request logging
app.use(
  morgan(env.nodeEnv === "production" ? "combined" : "dev")
);

// Cookie and request body parsing
app.use(cookieParser());

app.use(express.json({ limit: "2mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "2mb",
  })
);

// Production healthcheck
app.get("/api/health", async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    await pool.query({
      sql: "SELECT 1",
      timeout: 5000,
    });

    return res.status(200).json({
      success: true,
      message: "Better Result Home Tuition API is running",
      database: "connected",
      timestamp: new Date().toISOString(),
      adminRevision: "workspace-routing-014",
    });
  } catch (error) {
    console.error("Database healthcheck failed:", error.code);

    return res.status(503).json({
      success: false,
      message: "Service temporarily unavailable",
      database: "unavailable",
      timestamp: new Date().toISOString(),
    });
  }
});

// API rate limiting
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 150,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  })
);

// Existing application routes
app.use("/api", businessSettingsRoutes);
app.use("/api", publicRoutes);
app.use("/api", paymentRoutes);
app.use("/api/admin", adminRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
