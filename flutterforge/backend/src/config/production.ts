
export const productionConfig = {
  isProduction: process.env.NODE_ENV === "production",

  shutdownTimeoutMs: Number(
    process.env.SHUTDOWN_TIMEOUT_MS || 15000,
  ),

  requestTimeoutMs: Number(
    process.env.REQUEST_TIMEOUT_MS || 120000,
  ),

  keepAliveTimeoutMs: Number(
    process.env.KEEP_ALIVE_TIMEOUT_MS || 65000,
  ),

  headersTimeoutMs: Number(
    process.env.HEADERS_TIMEOUT_MS || 66000,
  ),

  maxRequestsPerConnection: Number(
    process.env.MAX_REQUESTS_PER_CONNECTION || 1000,
  ),

  logLevel:
    process.env.LOG_LEVEL ||
    (process.env.NODE_ENV === "production" ? "info" : "debug"),
} as const;
