import { Router } from "express";
import { exportController } from "../controllers/export.controller";
import { authMiddleware } from "../middleware/auth";

const router = Router();

router.post(
  "/projects/:projectId",
  authMiddleware,
  exportController.exportProject.bind(exportController),
);

router.get(
  "/download/:fileName",
  authMiddleware,
  exportController.download.bind(exportController),
);

export default router;
