import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

export interface ToolContext {
  runId: string;
  signal?: AbortSignal;
}

export interface ToolResult {
  success: boolean;
  data?: unknown;
  error?: string;
  changedFiles?: string[];
}

export const execFileAsync = promisify(execFile);

export function projectRoot(projectId: string): string {
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(projectId)) {
    throw new Error("Invalid project identifier");
  }

  return path.resolve(
    process.env.PROJECTS_ROOT ??
      path.resolve(process.cwd(), "../projects"),
    projectId,
  );
}

export function safeProjectPath(
  projectId: string,
  relativePath: string,
): string {
  if (!relativePath || path.isAbsolute(relativePath)) {
    throw new Error("Path must be relative to the project");
  }

  const root = projectRoot(projectId);
  const resolved = path.resolve(root, relativePath);

  if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) {
    throw new Error("Path traversal detected");
  }

  return resolved;
}

export async function ensureProject(projectId: string): Promise<string> {
  const root = projectRoot(projectId);
  await fs.mkdir(root, { recursive: true });
  return root;
}

export function result(
  success: boolean,
  data?: unknown,
  error?: string,
  changedFiles?: string[],
): ToolResult {
  return { success, data, error, changedFiles };
}
