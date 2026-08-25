import { Router } from "express";
import { getHealthStatus } from "../utils/health";

const router = Router();

router.get("/health", async (_req, res, next) => {
  try {
    const health = await getHealthStatus();

    res.status(health.status === "ok" ? 200 : 503).json(health);
  } catch (error) {
    next(error);
  }
});

export default router;
