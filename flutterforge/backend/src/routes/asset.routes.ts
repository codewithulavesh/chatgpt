import { Router } from "express";
import multer from "multer";

import { AssetController } from "../controllers/asset.controller";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 1,
  },
});

export function createAssetRoutes(
  controller: AssetController,
): Router {
  const router = Router();

  router.post(
    "/projects/:projectId/assets",
    upload.single("file"),
    controller.upload.bind(controller),
  );

  router.get(
    "/projects/:projectId/assets",
    controller.list.bind(controller),
  );

  router.get(
    "/projects/:projectId/assets/:assetId",
    controller.get.bind(controller),
  );

  router.delete(
    "/projects/:projectId/assets/:assetId",
    controller.delete.bind(controller),
  );

  return router;
}
