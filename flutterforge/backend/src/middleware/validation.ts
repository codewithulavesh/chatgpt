import type {
  FastifyRequest,
} from "fastify";

import {
  z,
} from "zod";

import {
  badRequest,
} from "../utils/errors.js";

export function validateBody<
  T extends z.ZodType,
>(
  schema: T,
  request: FastifyRequest,
): z.infer<T> {
  const result =
    schema.safeParse(
      request.body,
    );

  if (!result.success) {
    throw badRequest(
      "Request validation failed",
      result.error.flatten(),
    );
  }

  return result.data;
}

export function validateParams<
  T extends z.ZodType,
>(
  schema: T,
  request: FastifyRequest,
): z.infer<T> {
  const result =
    schema.safeParse(
      request.params,
    );

  if (!result.success) {
    throw badRequest(
      "Parameter validation failed",
      result.error.flatten(),
    );
  }

  return result.data;
}

export function validateQuery<
  T extends z.ZodType,
>(
  schema: T,
  request: FastifyRequest,
): z.infer<T> {
  const result =
    schema.safeParse(
      request.query,
    );

  if (!result.success) {
    throw badRequest(
      "Query validation failed",
      result.error.flatten(),
    );
  }

  return result.data;
}
