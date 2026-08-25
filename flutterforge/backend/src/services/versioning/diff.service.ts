import fs from "node:fs/promises";
import path from "node:path";
import { snapshotService } from "./snapshot.service";

export interface DiffFile {
  path: string;
  status:
    | "added"
    | "modified"
    | "deleted"
    | "unchanged";
  before?: string;
  after?: string;
  additions: number;
  deletions: number;
}

export interface ProjectDiff {
  files: DiffFile[];
  additions: number;
  deletions: number;
}

function countLines(value: string): number {
  if (!value) {
    return 0;
  }

  return value.split(/\r?\n/).length;
}

function lineDiff(
  before: string,
  after: string,
): { additions: number; deletions: number } {
  const oldLines = before.split(/\r?\n/);
  const newLines = after.split(/\r?\n/);

  const oldSet = new Map<string, number>();
  const newSet = new Map<string, number>();

  for (const line of oldLines) {
    oldSet.set(line, (oldSet.get(line) ?? 0) + 1);
  }

  for (const line of newLines) {
    newSet.set(line, (newSet.get(line) ?? 0) + 1);
  }

  let additions = 0;
  let deletions = 0;

  for (const [line, count] of newSet) {
    const previous = oldSet.get(line) ?? 0;

    if (count > previous) {
      additions += count - previous;
    }
  }

  for (const [line, count] of oldSet) {
    const current = newSet.get(line) ?? 0;

    if (count > current) {
      deletions += count - current;
    }
  }

  return { additions, deletions };
}

class DiffService {
  private async readProjectFiles(
    projectPath: string,
  ): Promise<Map<string, string>> {
    const result = new Map<string, string>();

    const ignored = new Set([
      ".git",
      ".dart_tool",
      "build",
      "node_modules",
      ".idea",
      ".gradle",
      "Pods",
    ]);

    const walk = async (
      directory: string,
    ): Promise<void> => {
      const entries = await fs.readdir(
        directory,
        { withFileTypes: true },
      );

      for (const entry of entries) {
        const absolute = path.join(
          directory,
          entry.name,
        );

        const relative = path.relative(
          projectPath,
          absolute,
        );

        if (
          relative
            .split(path.sep)
            .some((segment) =>
              ignored.has(segment),
            )
        ) {
          continue;
        }

        if (entry.isDirectory()) {
          await walk(absolute);
        } else if (entry.isFile()) {
          const buffer =
            await fs.readFile(absolute);

          result.set(
            relative,
            buffer.toString("utf8"),
          );
        }
      }
    };

    await walk(projectPath);

    return result;
  }

  async compareSnapshotWithProject(
    snapshotId: string,
    projectPath: string,
  ): Promise<ProjectDiff> {
    const snapshot =
      await snapshotService.readSnapshot(
        snapshotId,
      );

    const current =
      await this.readProjectFiles(projectPath);

    const before = new Map(
      snapshot.files.map((file) => [
        file.relativePath,
        file.content,
      ]),
    );

    const paths = new Set([
      ...before.keys(),
      ...current.keys(),
    ]);

    const files: DiffFile[] = [];

    for (const filePath of paths) {
      const oldValue = before.get(filePath);
      const newValue = current.get(filePath);

      if (
        oldValue === undefined &&
        newValue !== undefined
      ) {
        files.push({
          path: filePath,
          status: "added",
          after: newValue,
          additions: countLines(newValue),
          deletions: 0,
        });

        continue;
      }

      if (
        oldValue !== undefined &&
        newValue === undefined
      ) {
        files.push({
          path: filePath,
          status: "deleted",
          before: oldValue,
          additions: 0,
          deletions: countLines(oldValue),
        });

        continue;
      }

      if (
        oldValue !== undefined &&
        newValue !== undefined &&
        oldValue !== newValue
      ) {
        const diff = lineDiff(
          oldValue,
          newValue,
        );

        files.push({
          path: filePath,
          status: "modified",
          before: oldValue,
          after: newValue,
          ...diff,
        });
      }
    }

    return {
      files,
      additions: files.reduce(
        (sum, file) => sum + file.additions,
        0,
      ),
      deletions: files.reduce(
        (sum, file) => sum + file.deletions,
        0,
      ),
    };
  }

  async getWorkingTreeDiff(
    projectPath: string,
  ): Promise<ProjectDiff> {
    const emptySnapshot = {
      id: "working-tree",
      projectId: "",
      createdAt: new Date().toISOString(),
      files: [],
    };

    const current =
      await this.readProjectFiles(projectPath);

    const files: DiffFile[] = [];

    for (const [filePath, content] of current) {
      files.push({
        path: filePath,
        status: "added",
        after: content,
        additions: countLines(content),
        deletions: 0,
      });
    }

    void emptySnapshot;

    return {
      files,
      additions: files.reduce(
        (sum, file) => sum + file.additions,
        0,
      ),
      deletions: 0,
    };
  }
}

export const diffService =
  new DiffService();
