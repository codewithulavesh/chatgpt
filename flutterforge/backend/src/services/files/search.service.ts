import fs from "node:fs/promises";
import path from "node:path";
import { secureProjectPath } from "../../utils/pathSecurity";

export interface SearchResult {
  path: string;
  line: number;
  text: string;
}

const DEFAULT_IGNORES = new Set([
  ".git", ".dart_tool", "build", ".idea", ".gradle", "node_modules", ".DS_Store",
]);

export class SearchService {
  async search(
    projectRoot: string,
    query: string,
    relativeRoot = ".",
    extensions?: string[],
    maxResults = 100,
  ): Promise<SearchResult[]> {
    const root = secureProjectPath(projectRoot, relativeRoot);
    const results: SearchResult[] = [];
    const extensionSet = extensions ? new Set(extensions) : undefined;

    const walk = async (dir: string) => {
      if (results.length >= maxResults) return;

      const entries = await fs.readdir(dir, { withFileTypes: true });

      for (const entry of entries) {
        if (results.length >= maxResults) return;
        if (DEFAULT_IGNORES.has(entry.name)) continue;

        const absolute = path.join(dir, entry.name);

        if (entry.isDirectory()) {
          await walk(absolute);
          continue;
        }

        if (!entry.isFile()) continue;
        if (extensionSet && !extensionSet.has(path.extname(entry.name))) continue;

        try {
          const stat = await fs.stat(absolute);
          if (stat.size > 2 * 1024 * 1024) continue;

          const text = await fs.readFile(absolute, "utf8");
          const lines = text.split(/\r?\n/);

          lines.forEach((line, index) => {
            if (results.length < maxResults && line.toLowerCase().includes(query.toLowerCase())) {
              results.push({
                path: path.relative(projectRoot, absolute),
                line: index + 1,
                text: line.slice(0, 2000),
              });
            }
          });
        } catch {
          // Binary/unreadable files are intentionally skipped.
        }
      }
    };

    await walk(root);
    return results;
  }
}

export const searchService = new SearchService();
