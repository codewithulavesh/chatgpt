import type { Request, Response } from "express";

export class ErrorController {
  health = async (_req: Request, res: Response) => {
    return res.json({
      success: true,
      data: {
        status: "operational",
        timestamp: new Date().toISOString(),
      },
    });
  };

  notFound = async (_req: Request, res: Response) => {
    return res.status(404).json({
      success: false,
      error: {
        code: "ROUTE_NOT_FOUND",
        message: "The requested API endpoint does not exist.",
      },
    });
  };
}
