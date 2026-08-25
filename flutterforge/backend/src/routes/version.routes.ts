import { Router } from "express";

export function createVersionRoutes(
  controller: any,
  auth: any,
) {
  const router = Router();

  router.get(
    "/projects/:projectId",
    auth,
    controller.list,
  );

  router.get(
    "/projects/:projectId/:versionId",
    auth,
    controller.get,
  );

  router.post(
    "/projects/:projectId/:versionId/rollback",
    auth,
    controller.rollback,
  );

  return router;
}
