import fs from "node:fs/promises";
import path from "node:path";

export async function cleanupExpiredExports(
  directory: string,
  maxAgeMs: number,
): Promise<number> {
  const root = path.resolve(directory);
  const now = Date.now();

  let removed = 0;

  const entries = await fs.readdir(root, {
    withFileTypes: true,
  });

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".zip")) {
      continue;
    }

    const filePath = path.join(root, entry.name);

    const stat = await fs.stat(filePath);

    if (now - stat.mtimeMs > maxAgeMs) {
      await fs.rm(filePath, {
        force: true,
      });

      removed++;
    }
  }

  return removed;
}
