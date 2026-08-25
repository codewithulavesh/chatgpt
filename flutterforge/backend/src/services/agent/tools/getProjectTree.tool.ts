import fs from "node:fs/promises";
import path from "node:path";
import { AgentTool } from "../toolRegistry.service";
import { projectRoot, result } from "./_base";

const IGNORED = new Set([
  ".git",
  ".dart_tool",
  "build",
  ".idea",
  ".vscode",
]);

async function walk(
  root: string,
  current: string,
  depth: number,
  output: unknown[],
): Promise<void> {
  if (depth > 12) return;

  const entries = await fs.readdir(current, { withFileTypes: true });

  for (const entry of entries.sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    if (IGNORED.has(entry.name)) continue;

    const full = path.join(current, entry.name);
    const relative = path.relative(root, full);

    if (entry.isDirectory()) {
      output.push({
        type: "directory",
        path: relative,
      });

      await walk(root, full, depth + 1, output);
    } else {
      output.push({
        type: "file",
        path: relative,
      });
    }

    if (output.length >= 10_000) return;
  }
}

export const getProjectTreeTool: AgentTool = {
  name: "getProjectTree",
  description: "Return the project tree excluding generated directories.",
  async execute(input) {
    try {
      const root = projectRoot(String(input.projectId));
      const entries: unknown[] = [];

      await fs.mkdir(root, { recursive: true });
      await walk(root, root, 0, entries);

      return result(true, {
        entries,
        truncated: entries.length >= 10_000,
      });
    } catch (error) {
      return result(
        false,
        undefined,
        error instanceof Error ? error.message : String(error),
      );
    }
  },
};
