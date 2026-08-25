import type {
  FastifyInstance,
} from "fastify";

import rateLimit from "@fastify/rate-limit";

import {
  LIMITS,
} from "../config/limits.js";

export async function registerRateLimit(
  app: FastifyInstance,
): Promise<void> {
  await app.register(
    rateLimit,
    {
      global: true,

      max:
        LIMITS.rateLimit.global,

      timeWindow:
        "1 minute",

      keyGenerator:
        (request) => {
          const forwarded =
            request.headers[
              "x-forwarded-for"
            ];

          if (
            typeof forwarded ===
            "string"
          ) {
            return forwarded
              .split(",")[0]
              ?.trim() ||
              request.ip;
          }

          return request.ip;
        },

      errorResponseBuilder:
        (_request, context) => ({
          success: false,
          error: {
            code:
              "RATE_LIMITED",
            message:
              `Too many requests. Retry in ${Math.ceil(
                context.ttl / 1000,
              )} seconds.`,
          },
        }),
    },
  );
}
