import { Router } from "express";

export function createFollowupRoutes(
  controller: any,
  auth: any,
  validate: any,
) {
  const router = Router();

  router.post(
    "/:generationId",
    auth,
    validate,
    controller.create,
  );

  return router;
}
