import pino from "pino";
import { env } from "../config/env.js";

export const logger = pino({
  level: env.LOG_LEVEL,

  base: {
    service: "flutterforge-backend",
    environment: env.NODE_ENV,
  },

  timestamp: pino.stdTimeFunctions.isoTime,

  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "*.authorization",
      "*.password",
      "*.token",
      "*.apiKey",
      "*.api_key",
      "*.serviceRoleKey",
      "*.service_role_key",
    ],
    censor: "[REDACTED]",
  },
});
