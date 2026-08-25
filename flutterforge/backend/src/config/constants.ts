export const APP_NAME = "FlutterForge";
export const APP_VERSION = "1.0.0";

export const API_PREFIX = "/api/v1";

export const DEFAULT_HOST = "127.0.0.1";
export const DEFAULT_PORT = 8080;

export const HEALTH_PATH = "/health";
export const READY_PATH = "/ready";

export const PROJECT_ID_REGEX = /^[a-zA-Z0-9_-]{8,128}$/;

export const PROJECT_NAME_REGEX =
  /^[a-zA-Z0-9][a-zA-Z0-9 _.-]{0,99}$/;

export const ALLOWED_PROJECT_EXTENSIONS = new Set([
  ".dart",
  ".yaml",
  ".yml",
  ".json",
  ".xml",
  ".gradle",
  ".properties",
  ".md",
  ".txt",
  ".html",
  ".css",
  ".js",
  ".ts",
  ".tsx",
  ".jsx",
  ".svg",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gitignore",
]);

export const BLOCKED_ROOT_ENTRIES = new Set([
  ".git",
  ".env",
  ".env.local",
  ".env.production",
  ".env.development",
  "node_modules",
  ".dart_tool",
  "build",
  ".idea",
  ".vscode",
]);

export const ALLOWED_EXECUTABLES = new Set([
  "flutter",
  "dart",
]);

export const SHUTDOWN_SIGNALS = [
  "SIGINT",
  "SIGTERM",
] as const;
