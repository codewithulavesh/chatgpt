
import { Router } from "express";
import { getHealthStatus } from "../utils/health";
import { getMetrics } from "../utils/metrics";

const router = Router();

router.get("/health", async (_req, res, next) => {
  try {
    const result = await getHealthStatus();

    res.status(result.status === "ok" ? 200 : 503).json(result);
  } catch (error) {
    next(error);
  }
});

router.get("/metrics", (_req, res) => {
  res.status(200).json({
    success: true,
    data: getMetrics(),
  });
});

router.get("/version", (_req, res) => {
  res.status(200).json({
    service: "flutterforge-backend",
    version: process.env.APP_VERSION || "1.0.0",
    environment: process.env.NODE_ENV || "development",
  });
});

export default router;
