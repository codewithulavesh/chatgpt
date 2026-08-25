
import http from "node:http";
import { productionConfig } from "../config/production";
import { logger } from "./logger";

let shuttingDown = false;

export function setupGracefulShutdown(
  server: http.Server,
): void {
  const shutdown = (signal: string): void => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;

    logger.info?.(
      `Graceful shutdown started: ${signal}`,
    );

    server.close((error) => {
      if (error) {
        logger.error?.(error);
        process.exit(1);
      }

      logger.info?.(
        "HTTP server stopped accepting new connections",
      );

      process.exit(0);
    });

    setTimeout(() => {
      logger.error?.(
        "Graceful shutdown timeout exceeded",
      );

      process.exit(1);
    }, productionConfig.shutdownTimeoutMs).unref();
  };

  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
}
