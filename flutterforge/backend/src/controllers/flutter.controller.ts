import type { Request, Response, NextFunction } from "express";
import {
  flutterCommandSchema,
  flutterCreateSchema,
} from "../schemas/flutter.schema.js";
import { AppError } from "../utils/errors.js";

export class FlutterController {
  constructor(
    private readonly flutterService: any,
  ) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);
      const input = flutterCreateSchema.parse(req.body);

      const result = await this.flutterService.create({
        ...input,
        userId,
        requestId: req.id,
      });

      return res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  analyze = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);

      const result = await this.flutterService.analyze({
        projectId: req.params.projectId,
        userId,
        requestId: req.id,
      });

      return res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  test = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);

      const result = await this.flutterService.test({
        projectId: req.params.projectId,
        userId,
        requestId: req.id,
      });

      return res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  build = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);
      const input = flutterCommandSchema.parse({
        ...req.body,
        projectId: req.params.projectId,
      });

      const result = await this.flutterService.build({
        ...input,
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

  devices = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);

      const result = await this.flutterService.devices({
        userId,
        requestId: req.id,
      });

      return res.json({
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
