import fs from "node:fs/promises";

export interface HealthStatus {
  status: "ok" | "degraded";
  timestamp: string;
  checks: Record<string, boolean>;
}

export async function getHealthStatus(): Promise<HealthStatus> {
  const checks: Record<string, boolean> = {};

  try {
    await fs.access(process.cwd());
    checks.filesystem = true;
  } catch {
    checks.filesystem = false;
  }

  checks.environment = Boolean(process.env.NODE_ENV);

  const healthy = Object.values(checks).every(Boolean);

  return {
    status: healthy ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    checks,
  };
}
