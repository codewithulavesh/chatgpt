import type {
  FastifyError,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import {
  isAppError,
} from "../utils/errors.js";

import {
  logger,
} from "../utils/logger.js";

export function errorHandler(
  error: FastifyError | unknown,
  request: FastifyRequest,
  reply: FastifyReply,
): void {
  if (reply.sent) {
    return;
  }

  if (isAppError(error)) {
    const status =
      error.statusCode;

    if (status >= 500) {
      logger.error(
        {
          err: error,
          requestId:
            request.requestId,
          method:
            request.method,
          url: request.url,
        },
        error.message,
      );
    }

    reply
      .status(status)
      .send({
        success: false,
        error: {
          code: error.code,
          message: error.expose
            ? error.message
            : "Internal server error",
          ...(error.expose &&
          error.details !== undefined
            ? {
                details:
                  error.details,
              }
            : {}),
          requestId:
            request.requestId,
        },
      });

    return;
  }

  logger.error(
    {
      err: error,
      requestId:
        request.requestId,
      method:
        request.method,
      url: request.url,
    },
    "Unhandled request error",
  );

  reply
    .status(500)
    .send({
      success: false,
      error: {
        code:
          "INTERNAL_ERROR",
        message:
          "Internal server error",
        requestId:
          request.requestId,
      },
    });
}
