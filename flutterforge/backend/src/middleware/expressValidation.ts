import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { AppError } from "../utils/errors";

export function validateBody<T extends z.ZodType>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(new AppError("Request validation failed", { statusCode: 400, code: "VALIDATION_ERROR", details: result.error.flatten() }));
    }

    req.body = result.data;
    next();
  };
}

export function validateParams<T extends z.ZodType>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      return next(new AppError("Parameter validation failed", { statusCode: 400, code: "VALIDATION_ERROR", details: result.error.flatten() }));
    }

    req.params = result.data;
    next();
  };
}

export function validateQuery<T extends z.ZodType>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return next(new AppError("Query validation failed", { statusCode: 400, code: "VALIDATION_ERROR", details: result.error.flatten() }));
    }

    req.query = result.data;
    next();
  };
}