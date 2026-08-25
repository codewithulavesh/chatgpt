import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";

export interface AuthUser {
  id: string;
  authenticated: boolean;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
      id?: string;
    }
  }
}

const isDev = process.env.NODE_ENV !== "production";

/**
 * Attaches a user identity to the request.
 *
 * In development, any Bearer token is accepted as a local dev user so the
 * frontend can be exercised without a configured identity provider.
 * In production this boundary must be connected to Supabase/JWT verification.
 */
export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authorization = req.headers.authorization;

  if (!authorization) {
    req.user = { id: "anonymous", authenticated: false };
    return next();
  }

  if (!authorization.startsWith("Bearer ")) {
    return next(
      new AppError("Invalid authorization header", {
        statusCode: 401,
        code: "UNAUTHORIZED",
      })
    );
  }

  const token = authorization.slice("Bearer ".length).trim();

  if (!token) {
    req.user = { id: "anonymous", authenticated: false };
    return next();
  }

  if (isDev) {
    req.user = { id: "dev-user", authenticated: true };
    return next();
  }

  // TODO(production): verify JWT with Supabase before marking authenticated.
  req.user = { id: "unknown", authenticated: false };
  next();
}

export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  authMiddleware(req, _res, () => {
    if (!req.user?.authenticated) {
      return next(
        new AppError("Authentication required", {
          statusCode: 401,
          code: "UNAUTHORIZED",
        })
      );
    }
    next();
  });
}