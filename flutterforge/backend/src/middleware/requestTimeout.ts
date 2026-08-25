
import { Request, Response, NextFunction } from "express";
import { productionConfig } from "../config/production";

export function requestTimeoutMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const timeout = setTimeout(() => {
    if (!res.headersSent) {
      res.status(408).json({
        success: false,
        error: {
          code: "REQUEST_TIMEOUT",
          message: "Request timed out",
        },
        requestId: req.requestId,
      });
    }

    req.destroy();
  }, productionConfig.requestTimeoutMs);

  const clear = (): void => {
    clearTimeout(timeout);
  };

  res.once("finish", clear);
  res.once("close", clear);

  next();
}
