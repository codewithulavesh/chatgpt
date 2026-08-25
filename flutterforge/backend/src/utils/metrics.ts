
import { Request, Response, NextFunction } from "express";

interface Metrics {
  requests: number;
  errors: number;
  activeRequests: number;
  totalResponseTimeMs: number;
}

const metrics: Metrics = {
  requests: 0,
  errors: 0,
  activeRequests: 0,
  totalResponseTimeMs: 0,
};

export function metricsMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const started = process.hrtime.bigint();

  metrics.requests++;
  metrics.activeRequests++;

  res.once("finish", () => {
    const elapsed =
      Number(process.hrtime.bigint() - started) / 1_000_000;

    metrics.totalResponseTimeMs += elapsed;
    metrics.activeRequests--;

    if (res.statusCode >= 500) {
      metrics.errors++;
    }
  });

  next();
}

export function getMetrics() {
  const average =
    metrics.requests > 0
      ? metrics.totalResponseTimeMs / metrics.requests
      : 0;

  return {
    requests: metrics.requests,
    errors: metrics.errors,
    activeRequests: metrics.activeRequests,
    averageResponseTimeMs: Number(average.toFixed(2)),
    uptimeSeconds: Math.floor(process.uptime()),
    memory: process.memoryUsage(),
  };
}
