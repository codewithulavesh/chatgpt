
import { Router } from "express";
import { getMetrics } from "../utils/metrics";

const router = Router();

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    data: getMetrics(),
  });
});

export default router;
