import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { AppError } from "../utils/errors.js";

const followupSchema = z.object({
  message: z.string().trim().min(1).max(20000),
});

export class FollowupController {
  constructor(
    private readonly generationService: any,
  ) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);
      const body = followupSchema.parse(req.body);

      const result = await this.generationService.followup({
        generationId: req.params.generationId,
        userId,
        message: body.message,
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
