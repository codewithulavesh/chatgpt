import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors.js";

export class VersionController {
  constructor(
    private readonly versionService: any,
  ) {}

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);

      const result = await this.versionService.list({
        projectId: req.params.projectId,
        userId,
      });

      return res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);

      const result = await this.versionService.get({
        projectId: req.params.projectId,
        versionId: req.params.versionId,
        userId,
      });

      if (!result) {
        throw new AppError("Version not found", 404, "VERSION_NOT_FOUND");
      }

      return res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  rollback = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);

      const result = await this.versionService.rollback({
        projectId: req.params.projectId,
        versionId: req.params.versionId,
        userId,
        requestId: req.id,
      });

      return res.status(202).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  private requireUserId(req: Request): string {
    const user = (req as any).user;

    if (!user?.id) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    return user.id;
  }
}
