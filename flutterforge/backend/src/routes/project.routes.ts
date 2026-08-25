import { Router } from "express";

export function createProjectRoutes(
  controller: any,
  auth: any,
  validate: any,
) {
  const router = Router();

  router.post(
    "/",
    auth,
    validate,
    controller.create,
  );

  router.get(
    "/",
    auth,
    controller.list,
  );

  router.get(
    "/:projectId",
    auth,
    controller.get,
  );

  router.patch(
    "/:projectId",
    auth,
    validate,
    controller.update,
  );

  router.delete(
    "/:projectId",
    auth,
    controller.remove,
  );

  return router;
}
