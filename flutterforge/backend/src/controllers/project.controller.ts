import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { AppError } from "../utils/errors.js";

const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(2000).optional(),
});

const updateProjectSchema = createProjectSchema.partial();

export class ProjectController {
  constructor(
    private readonly projectService: any,
  ) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);
      const input = createProjectSchema.parse(req.body);

      const project = await this.projectService.create({
        ...input,
        userId,
        requestId: req.id,
      });

      return res.status(201).json({
        success: true,
        data: project,
      });
    } catch (error) {
      next(error);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);

      const projects = await this.projectService.list({
        userId,
        cursor: typeof req.query.cursor === "string"
          ? req.query.cursor
          : undefined,
        limit: Math.min(
          Math.max(Number(req.query.limit) || 20, 1),
          100,
        ),
      });

      return res.json({
        success: true,
        data: projects,
      });
    } catch (error) {
      next(error);
    }
  };

  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);

      const project = await this.projectService.get({
        projectId: req.params.projectId,
        userId,
      });

      if (!project) {
        throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
      }

      return res.json({
        success: true,
        data: project,
      });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);
      const input = updateProjectSchema.parse(req.body);

      const project = await this.projectService.update({
        projectId: req.params.projectId,
        userId,
        ...input,
        requestId: req.id,
      });

      return res.json({
        success: true,
        data: project,
      });
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = this.requireUserId(req);

      await this.projectService.remove({
        projectId: req.params.projectId,
        userId,
        requestId: req.id,
      });

      return res.status(204).send();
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
