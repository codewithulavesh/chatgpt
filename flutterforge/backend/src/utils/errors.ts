export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;
  readonly expose: boolean;

  constructor(
    message: string,
    options: {
      statusCode?: number;
      code?: string;
      details?: unknown;
      expose?: boolean;
      cause?: unknown;
    } = {},
  ) {
    super(message, {
      cause: options.cause,
    });

    this.name = "AppError";
    this.statusCode = options.statusCode ?? 500;
    this.code =
      options.code ?? "INTERNAL_ERROR";
    this.details = options.details;
    this.expose =
      options.expose ??
      this.statusCode < 500;
  }
}

export function isAppError(
  error: unknown,
): error is AppError {
  return error instanceof AppError;
}

export function badRequest(
  message: string,
  details?: unknown,
): AppError {
  return new AppError(message, {
    statusCode: 400,
    code: "BAD_REQUEST",
    details,
  });
}

export function unauthorized(
  message = "Authentication required",
): AppError {
  return new AppError(message, {
    statusCode: 401,
    code: "UNAUTHORIZED",
  });
}

export function forbidden(
  message = "Access denied",
): AppError {
  return new AppError(message, {
    statusCode: 403,
    code: "FORBIDDEN",
  });
}

export function notFound(
  message = "Resource not found",
): AppError {
  return new AppError(message, {
    statusCode: 404,
    code: "NOT_FOUND",
  });
}

export function conflict(
  message: string,
): AppError {
  return new AppError(message, {
    statusCode: 409,
    code: "CONFLICT",
  });
}
