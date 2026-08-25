import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { projectPreviewService } from "../services/preview/projectPreview.service";
import { AppError } from "../utils/errors";

const startSchema = z.object({
  projectId: z.string().min(1).max(128),
});

export class PreviewController {
  /**
   * POST /api/v1/preview — body: { projectId }
   * Kicks off (or dedupes) a web build + preview server for the project.
   */
  start = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = startSchema.parse(req.body);

      // Respond immediately; the build continues in the background.
      void projectPreviewService.build(input.projectId).catch((error) => {
        console.error("[PreviewController] build failed:", error);
      });

      res.status(202).json({
        success: true,
        data: projectPreviewService.getStatus(input.projectId),
      });
    } catch (error) {
      next(error);
    }
  };

  /** GET /api/v1/preview/project/:projectId — current status + URL */
  getByProject = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const info = projectPreviewService.getStatus(req.params.projectId);
      res.json({ success: true, data: info });
    } catch (error) {
      next(error);
    }
  };

  /** POST /api/v1/preview/project/:projectId/build — rebuild and wait */
  build = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const info = await projectPreviewService.build(req.params.projectId);
      res.json({ success: true, data: info });
    } catch (error) {
      next(error);
    }
  };

  /** POST /api/v1/preview/project/:projectId/hot-reload */
  hotReload = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const info = await projectPreviewService.hotReload(req.params.projectId);
      res.json({ success: true, data: info });
    } catch (error) {
      next(error);
    }
  };

  /** DELETE /api/v1/preview/project/:projectId — stop server */
  stop = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await projectPreviewService.stop(req.params.projectId);
      res.json({ success: true, data: { stopped: true } });
    } catch (error) {
      next(error);
    }
  };
}