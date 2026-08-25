import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { fileController } from "../controllers/file.controller";
import {
  readFileSchema,
  writeFileSchema,
  editFileSchema,
  searchFilesSchema,
  treeSchema,
} from "../schemas/file.schema";

function validation(schema: z.ZodType) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body ?? req.query ?? {});
    if (!result.success) {
      res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed",
          details: result.error.flatten(),
        },
      });
      return;
    }
    next();
  };
}

const router = Router();

// Express 5 requires named wildcards; adapt splat -> req.params.path for the controller
router.get("/:projectId/read/*splat", (req, res, next) => {
  (req.params as Record<string, string>).path = (req.params as any).splat;
  void Promise.resolve(fileController.read(req, res, next));
});
router.post("/:projectId/write", validation(writeFileSchema), fileController.write);
router.post("/:projectId/patch", validation(editFileSchema), fileController.patch);
router.post("/:projectId/search", validation(searchFilesSchema), fileController.search);
router.post("/:projectId/tree", validation(treeSchema), fileController.tree);

export default router;