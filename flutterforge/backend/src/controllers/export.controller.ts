import { Request, Response, NextFunction } from "express";
import { exportService } from "../services/export/export.service";

export class ExportController {
  async exportProject(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const projectId = String(req.params.projectId);

      const userId = String(
        (req as Request & { user?: { id?: string } }).user?.id ?? "",
      );

      if (!userId) {
        res.status(401).json({
          error: "Unauthorized",
        });
        return;
      }

      const result = await exportService.exportProject({
        projectId,
        userId,
        includeBuildArtifacts:
          req.body?.includeBuildArtifacts === true,
      });

      res.status(200).json({
        success: true,
        data: {
          projectId: result.projectId,
          fileName: result.fileName,
          size: result.size,
          downloadUrl: `/api/export/download/${encodeURIComponent(
            result.fileName,
          )}`,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async download(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const fileName = String(req.params.fileName);

      if (
        !/^[a-zA-Z0-9_-]+-\d+\.zip$/.test(fileName)
      ) {
        res.status(400).json({
          error: "Invalid export file",
        });
        return;
      }

      const root = process.env.EXPORTS_ROOT || 
        require("node:path").resolve(process.cwd(), "../exports");

      const filePath = require("node:path").resolve(
        root,
        fileName,
      );

      if (
        !filePath.startsWith(
          `${require("node:path").resolve(root)}${require("node:path").sep}`,
        )
      ) {
        res.status(400).json({
          error: "Invalid export path",
        });
        return;
      }

      res.download(filePath, fileName, (error) => {
        if (error && !res.headersSent) {
          next(error);
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

export const exportController = new ExportController();
