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

async function search(
  root: string,
  current: string,
  query: string,
  output: unknown[],
): Promise<void> {
  if (output.length >= 500) return;

  const entries = await fs.readdir(current, { withFileTypes: true });

  for (const entry of entries) {
    if (IGNORED.has(entry.name)) continue;

    const full = path.join(current, entry.name);

    if (entry.isDirectory()) {
      await search(root, full, query, output);
      continue;
    }

    if (!/\.(dart|yaml|json|xml|gradle|kt|swift|plist|md|txt)$/i.test(entry.name)) {
      continue;
    }

    try {
      const stat = await fs.stat(full);

      if (stat.size > 2 * 1024 * 1024) continue;

      const content = await fs.readFile(full, "utf8");
      const index = content.toLowerCase().indexOf(query.toLowerCase());

      if (index !== -1) {
        const line = content.slice(0, index).split("\n").length;

        output.push({
          path: path.relative(root, full),
          line,
          preview: content
            .split("\n")
            .slice(Math.max(0, line - 2), line + 2)
            .join("\n"),
        });
      }
    } catch {
      // Ignore files that cannot be decoded safely.
    }
  }
}

export const searchFilesTool: AgentTool = {
  name: "searchFiles",
  description: "Search Flutter source files for text.",
  async execute(input) {
    try {
      const query = String(input.query ?? "").trim();

      if (!query) {
        return result(false, undefined, "query is required");
      }

      const root = projectRoot(String(input.projectId));
      const matches: unknown[] = [];

      await search(root, root, query, matches);

      return result(true, {
        query,
        matches,
        truncated: matches.length >= 500,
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
