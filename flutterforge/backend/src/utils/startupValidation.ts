import fs from "node:fs/promises";
import path from "node:path";

const REQUIRED_ENV = [
  "PORT",
  "CORS_ORIGIN",
];

const REQUIRED_DIRECTORIES = [
  "projects",
  "exports",
  "storage",
  "storage/cache",
  "storage/logs",
  "storage/snapshots",
];

export async function validateStartup(): Promise<void> {
  if (process.env.NODE_ENV === "test") {
    return;
  }

  const missing = REQUIRED_ENV.filter(
    (key) => !process.env[key],
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }

  const root = path.resolve(process.cwd(), "..");

  for (const directory of REQUIRED_DIRECTORIES) {
    await fs.mkdir(path.join(root, directory), {
      recursive: true,
    });
  }

  if (
    process.env.NODE_ENV === "production" &&
    process.env.JWT_SECRET &&
    process.env.JWT_SECRET.length < 32
  ) {
    throw new Error(
      "JWT_SECRET must contain at least 32 characters in production",
    );
  }
}
