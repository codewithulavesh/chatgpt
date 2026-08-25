import type { Request, Response, NextFunction } from "express";
import { randomUUID } from "node:crypto";
import { generationCreateSchema } from "../schemas/generation.schema.js";
import { AppError } from "../utils/errors.js";

export class GenerationController {
  constructor(
    private readonly generationService: any,
  ) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = generationCreateSchema.parse(req.body);
      const userId = this.requireUserId(req);

      const generation = await this.generationService.create({
        ...input,
        userId,
        requestId: req.id ?? randomUUID(),
      });

      res.status(202).json({
        success: true,
        data: generation,
      });
    } catch (error) {
      next(error);
    }
  };

  get = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = this.requireUserId(req);
      const generation = await this.generationService.get(
        req.params.generationId,
        userId,
      );

      if (!generation) {
        throw new AppError("Generation not found", { statusCode: 404, code: "GENERATION_NOT_FOUND" });
      }

      res.json({
        success: true,
        data: generation,
      });
    } catch (error) {
      next(error);
    }
  };

  cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = this.requireUserId(req);

      const result = await this.generationService.cancel(
        req.params.generationId,
        userId,
      );

      res.json({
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
      throw new AppError("Authentication required", { statusCode: 401, code: "UNAUTHORIZED" });
    }

    return user.id;
  }
}
