import { Router } from "express";

export function createGenerationRoutes(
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
    "/:generationId",
    auth,
    controller.get,
  );

  router.post(
    "/:generationId/cancel",
    auth,
    controller.cancel,
  );

  return router;
}
