import type {
  FastifyRequest,
} from "fastify";

import {
  unauthorized,
} from "../utils/errors.js";

declare module "fastify" {
  interface FastifyRequest {
    user: {
      id: string;
      authenticated: boolean;
    };
  }
}

/*
 * Phase 1 establishes the authentication boundary.
 *
 * The application must not scatter authentication logic across
 * controllers. Phase 2 connects this boundary to the actual
 * Supabase/JWT identity provider.
 */
export async function authMiddleware(
  request: FastifyRequest,
): Promise<void> {
  const authorization =
    request.headers.authorization;

  if (!authorization) {
    request.user = {
      id: "anonymous",
      authenticated: false,
    };

    return;
  }

  if (
    !authorization.startsWith(
      "Bearer ",
    )
  ) {
    throw unauthorized(
      "Invalid authorization header",
    );
  }

  throw unauthorized(
    "Authentication provider is not configured",
  );
}

export async function requireAuth(
  request: FastifyRequest,
): Promise<void> {
  await authMiddleware(request);

  if (!request.user.authenticated) {
    throw unauthorized();
  }
}
