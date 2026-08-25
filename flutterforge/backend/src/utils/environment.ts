
export function assertProductionEnvironment(): void {
  if (process.env.NODE_ENV !== "production") {
    return;
  }

  const required = [
    "JWT_SECRET",
    "CORS_ORIGIN",
    "PROJECTS_ROOT",
    "EXPORTS_ROOT",
  ];

  const missing = required.filter(
    (key) => !process.env[key],
  );

  if (missing.length > 0) {
    throw new Error(
      `Production configuration missing: ${missing.join(", ")}`,
    );
  }

  if ((process.env.JWT_SECRET || "").length < 32) {
    throw new Error(
      "JWT_SECRET must contain at least 32 characters",
    );
  }

  if (
    process.env.CORS_ORIGIN === "*" &&
    process.env.NODE_ENV === "production"
  ) {
    throw new Error(
      "Wildcard CORS is forbidden in production",
    );
  }
}
