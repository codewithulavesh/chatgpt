
import "dotenv/config";

import http from "node:http";

import { createApp } from "./app";
import { logger } from "./utils/logger";
import { productionConfig } from "./config/production";
import { assertProductionEnvironment } from "./utils/environment";
import { setupGracefulShutdown } from "./utils/gracefulShutdown";

assertProductionEnvironment();

const app = createApp();

const server = http.createServer(app);

server.keepAliveTimeout =
  productionConfig.keepAliveTimeoutMs;

server.headersTimeout =
  productionConfig.headersTimeoutMs;

server.maxRequestsPerConnection =
  productionConfig.maxRequestsPerConnection;

const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || "0.0.0.0";

setupGracefulShutdown(server);

server.listen(PORT, HOST, () => {
  logger.info?.(
    `FlutterForge backend listening on ${HOST}:${PORT}`,
  );
});
