import { Router } from "express";

export function createFlutterRoutes(
  controller: any,
  auth: any,
  validate: any,
) {
  const router = Router();

  router.post(
    "/create",
    auth,
    validate,
    controller.create,
  );

  router.get(
    "/devices",
    auth,
    controller.devices,
  );

  router.post(
    "/:projectId/analyze",
    auth,
    controller.analyze,
  );

  router.post(
    "/:projectId/test",
    auth,
    controller.test,
  );

  router.post(
    "/:projectId/build",
    auth,
    validate,
    controller.build,
  );

  return router;
}
