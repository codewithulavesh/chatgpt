import type { Request, Response, NextFunction } from "express";
import { isAppError, AppError } from "../utils/errors";
import { logger } from "../utils/logger";

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (res.headersSent) {
    return;
  }

  const requestId = req.id ?? "unknown";

  if (isAppError(error)) {
    const status = error.statusCode;

    if (status >= 500) {
      logger.error(
        {
          err: error,
          requestId,
          method: req.method,
          url: req.url,
        },
        error.message,
      );
    }

    res.status(status).json({
      success: false,
      error: {
        code: error.code,
        message: error.expose ? error.message : "Internal server error",
        ...(error.expose && error.details !== undefined
          ? { details: error.details }
          : {}),
        requestId,
      },
    });

    return;
  }

  logger.error(
    {
      err: error,
      requestId,
      method: req.method,
      url: req.url,
    },
    "Unhandled request error",
  );

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Internal server error",
      requestId,
    },
  });
}