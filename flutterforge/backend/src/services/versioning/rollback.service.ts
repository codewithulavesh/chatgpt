import fs from "node:fs/promises";
import path from "node:path";
import { snapshotService } from "./snapshot.service";

interface RollbackInput {
  projectId: string;
  projectPath: string;
  snapshotId: string;
}

interface RestoreLatestInput {
  projectId: string;
  projectPath: string;
}

class RollbackService {
  private async backupCurrentProject(
    projectPath: string,
  ): Promise<string> {
    const backupId =
      `rollback-backup-${Date.now()}`;

    const backupRoot = path.resolve(
      process.env.STORAGE_ROOT ??
        path.resolve(process.cwd(), "../storage"),
      "snapshots",
      backupId,
    );

    await fs.mkdir(backupRoot, {
      recursive: true,
    });

    const files: string[] = [];

    const walk = async (
      current: string,
    ): Promise<void> => {
      const entries = await fs.readdir(
        current,
        { withFileTypes: true },
      );

      for (const entry of entries) {
        if (
          [
            ".git",
            ".dart_tool",
            "build",
            "node_modules",
          ].includes(entry.name)
        ) {
          continue;
        }

        const source = path.join(
          current,
          entry.name,
        );

        const relative = path.relative(
          projectPath,
          source,
        );

        if (entry.isDirectory()) {
          await walk(source);
        } else if (entry.isFile()) {
          files.push(relative);
        }
      }
    };

    await walk(projectPath);

    await fs.writeFile(
      path.join(
        backupRoot,
        "rollback.json",
      ),
      JSON.stringify({
        backupId,
        createdAt: new Date().toISOString(),
        projectPath,
        files,
      }),
      "utf8",
    );

    return backupId;
  }

  async rollbackToSnapshot(
    input: RollbackInput,
  ): Promise<void> {
    const projectPath =
      path.resolve(input.projectPath);

    const projectStat =
      await fs.stat(projectPath);

    if (!projectStat.isDirectory()) {
      throw new Error(
        "Invalid project directory",
      );
    }

    // Always create a recovery marker before destructive restoration.
    await this.backupCurrentProject(
      projectPath,
    );

    const manifest =
      await snapshotService.readSnapshot(
        input.snapshotId,
      );

    const snapshotFiles = new Set(
      manifest.files.map(
        (file) => file.relativePath,
      ),
    );

    await this.removeFilesNotInSnapshot(
      projectPath,
      snapshotFiles,
    );

    await snapshotService.restoreSnapshot(
      input.snapshotId,
      projectPath,
    );
  }

  private async removeFilesNotInSnapshot(
    projectPath: string,
    allowedFiles: Set<string>,
  ): Promise<void> {
    const ignored = new Set([
      ".git",
      ".dart_tool",
      "build",
      "node_modules",
    ]);

    const walk = async (
      current: string,
    ): Promise<void> => {
      const entries = await fs.readdir(
        current,
        { withFileTypes: true },
      );

      for (const entry of entries) {
        if (ignored.has(entry.name)) {
          continue;
        }

        const absolute = path.join(
          current,
          entry.name,
        );

        const relative = path.relative(
          projectPath,
          absolute,
        );

        if (entry.isDirectory()) {
          await walk(absolute);

          const remaining =
            await fs.readdir(absolute);

          if (remaining.length === 0) {
            await fs.rmdir(absolute);
          }

          continue;
        }

        if (
          !allowedFiles.has(relative)
        ) {
          await fs.unlink(absolute);
        }
      }
    };

    await walk(projectPath);
  }

  async restoreLatest(
    input: RestoreLatestInput,
  ): Promise<void> {
    const snapshots =
      await snapshotService.getVersionHistory(
        input.projectId,
        1,
      );

    if (snapshots.length === 0) {
      throw new Error(
        "No snapshot available",
      );
    }

    await this.rollbackToSnapshot({
      projectId: input.projectId,
      projectPath: input.projectPath,
      snapshotId: snapshots[0].id,
    });
  }
}

export const rollbackService =
  new RollbackService();
