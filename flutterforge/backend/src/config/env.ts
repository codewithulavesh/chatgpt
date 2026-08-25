import "dotenv/config";
import path from "node:path";
import { z } from "zod";

const optionalSecret = z.string().trim().min(1).optional();

const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  HOST: z.string().trim().min(1).default("127.0.0.1"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(8080),

  LOG_LEVEL: z
    .enum([
      "fatal",
      "error",
      "warn",
      "info",
      "debug",
      "trace",
      "silent",
    ])
    .default("info"),

  CORS_ORIGIN: z.string().trim().min(1),

  PROJECTS_ROOT: z.string().trim().min(1),
  EXPORTS_ROOT: z.string().trim().min(1),
  STORAGE_ROOT: z.string().trim().min(1),

  MAX_REQUEST_BODY_MB: z.coerce
    .number()
    .positive()
    .max(100)
    .default(10),

  MAX_FILE_SIZE_MB: z.coerce
    .number()
    .positive()
    .max(100)
    .default(20),

  MAX_PROJECT_SIZE_MB: z.coerce
    .number()
    .positive()
    .max(5000)
    .default(500),

  MAX_AGENT_STEPS: z.coerce
    .number()
    .int()
    .positive()
    .max(500)
    .default(50),

  MAX_AGENT_TOOL_CALLS: z.coerce
    .number()
    .int()
    .positive()
    .max(1000)
    .default(100),

  COMMAND_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .positive()
    .max(900_000)
    .default(120_000),

  COMMAND_OUTPUT_MB: z.coerce
    .number()
    .positive()
    .max(100)
    .default(5),

  OPENROUTER_API_KEY: optionalSecret,
  OPENROUTER_BASE_URL: z
    .string()
    .url()
    .optional(),
  OPENROUTER_MODEL: optionalSecret,

  LLM_PROVIDER: z
    .enum(["openrouter"])
    .default("openrouter"),
  LLM_API_KEY: optionalSecret,
  LLM_BASE_URL: z
    .string()
    .url()
    .default("https://openrouter.ai/api/v1"),
  DEFAULT_MODEL: optionalSecret,

  NEMOTRON_API_KEY: optionalSecret,
  NEMOTRON_BASE_URL: z.string().url().optional(),
  NEMOTRON_MODEL: optionalSecret,

  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_SERVICE_ROLE_KEY: optionalSecret,

  JWT_SECRET: z.string().min(32).optional(),
  JWT_ISSUER: z.string().trim().min(1).default("flutterforge"),
  JWT_AUDIENCE: z.string().trim().min(1).default("flutterforge-client"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration");
  console.error(parsed.error.flatten());
  process.exit(1);
}

const raw = parsed.data;

export const env = {
  ...raw,

  OPENROUTER_API_KEY:
    raw.OPENROUTER_API_KEY ?? raw.LLM_API_KEY,
  OPENROUTER_BASE_URL:
    raw.OPENROUTER_BASE_URL ??
    raw.LLM_BASE_URL ??
    "https://openrouter.ai/api/v1",
  OPENROUTER_MODEL:
    raw.OPENROUTER_MODEL ?? raw.DEFAULT_MODEL,

  PROJECTS_ROOT: path.resolve(raw.PROJECTS_ROOT),
  EXPORTS_ROOT: path.resolve(raw.EXPORTS_ROOT),
  STORAGE_ROOT: path.resolve(raw.STORAGE_ROOT),

  MAX_REQUEST_BODY_BYTES:
    raw.MAX_REQUEST_BODY_MB * 1024 * 1024,

  MAX_FILE_SIZE_BYTES:
    raw.MAX_FILE_SIZE_MB * 1024 * 1024,

  MAX_PROJECT_SIZE_BYTES:
    raw.MAX_PROJECT_SIZE_MB * 1024 * 1024,

  COMMAND_OUTPUT_BYTES:
    raw.COMMAND_OUTPUT_MB * 1024 * 1024,
};

export const isProduction =
  env.NODE_ENV === "production";

export const isDevelopment =
  env.NODE_ENV === "development";
