import { Router } from "express";

export function createPreviewRoutes(
  controller: any,
  auth: any,
  _validate: any,
) {
  const router = Router();

  router.post(
    "/",
    auth,
    controller.start.bind(controller),
  );

  router.get(
    "/project/:projectId",
    auth,
    controller.getByProject.bind(controller),
  );

  router.post(
    "/project/:projectId/build",
    auth,
    controller.build.bind(controller),
  );

  router.post(
    "/project/:projectId/hot-reload",
    auth,
    controller.hotReload.bind(controller),
  );

  router.delete(
    "/project/:projectId",
    auth,
    controller.stop.bind(controller),
  );

  // Legacy session routes kept for compatibility
  router.get(
    "/:sessionId",
    auth,
    (req: any, res, next) => {
      if (req.params.sessionId === "project") return next();
      controller.get(req, res, next);
    },
  );

  router.delete(
    "/:sessionId",
    auth,
    controller.stop.bind(controller),
  );

  return router;
}