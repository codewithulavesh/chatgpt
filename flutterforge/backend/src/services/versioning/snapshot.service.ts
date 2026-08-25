import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export interface SnapshotFile {
  relativePath: string;
  hash: string;
  size: number;
  content: string;
}

export interface SnapshotManifest {
  id: string;
  projectId: string;
  createdAt: string;
  files: SnapshotFile[];
}

export interface CreateSnapshotInput {
  id: string;
  projectId: string;
  projectPath: string;
}

export interface SnapshotMetadata {
  id: string;
  projectId: string;
  path: string;
  createdAt: string;
  files: number;
}

const STORAGE_ROOT = path.resolve(
  process.env.STORAGE_ROOT ??
    path.resolve(process.cwd(), "../storage"),
);

const SNAPSHOT_ROOT = path.join(
  STORAGE_ROOT,
  "snapshots",
);

const IGNORED_DIRECTORIES = new Set([
  ".git",
  ".dart_tool",
  "build",
  "node_modules",
  ".idea",
  ".gradle",
  "Pods",
]);

const MAX_FILE_SIZE =
  Number(process.env.SNAPSHOT_MAX_FILE_SIZE ?? 10 * 1024 * 1024);

class SnapshotService {
  private async ensureStorage(): Promise<void> {
    await fs.mkdir(SNAPSHOT_ROOT, {
      recursive: true,
    });
  }

  private shouldIgnore(relativePath: string): boolean {
    return relativePath
      .split(path.sep)
      .some((segment) =>
        IGNORED_DIRECTORIES.has(segment),
      );
  }

  private async collectFiles(
    root: string,
    current: string = root,
  ): Promise<SnapshotFile[]> {
    const entries = await fs.readdir(current, {
      withFileTypes: true,
    });

    const result: SnapshotFile[] = [];

    for (const entry of entries) {
      const absolutePath = path.join(
        current,
        entry.name,
      );

      const relativePath = path.relative(
        root,
        absolutePath,
      );

      if (this.shouldIgnore(relativePath)) {
        continue;
      }

      if (entry.isDirectory()) {
        result.push(
          ...(await this.collectFiles(
            root,
            absolutePath,
          )),
        );
        continue;
      }

      if (!entry.isFile()) {
        continue;
      }

      const stat = await fs.stat(absolutePath);

      if (stat.size > MAX_FILE_SIZE) {
        continue;
      }

      const buffer = await fs.readFile(
        absolutePath,
      );

      const content = buffer.toString("utf8");

      const hash = crypto
        .createHash("sha256")
        .update(buffer)
        .digest("hex");

      result.push({
        relativePath,
        hash,
        size: stat.size,
        content,
      });
    }

    return result;
  }

  async createSnapshot(
    input: CreateSnapshotInput,
  ): Promise<SnapshotMetadata> {
    await this.ensureStorage();

    const projectPath = path.resolve(
      input.projectPath,
    );

    const stat = await fs.stat(projectPath);

    if (!stat.isDirectory()) {
      throw new Error(
        "Project path must be a directory",
      );
    }

    const files = await this.collectFiles(
      projectPath,
    );

    const snapshotPath = path.join(
      SNAPSHOT_ROOT,
      input.id,
    );

    await fs.mkdir(snapshotPath, {
      recursive: true,
    });

    const manifest: SnapshotManifest = {
      id: input.id,
      projectId: input.projectId,
      createdAt: new Date().toISOString(),
      files,
    };

    await fs.writeFile(
      path.join(snapshotPath, "manifest.json"),
      JSON.stringify(manifest),
      "utf8",
    );

    return {
      id: input.id,
      projectId: input.projectId,
      path: snapshotPath,
      createdAt: manifest.createdAt,
      files: files.length,
    };
  }

  async readSnapshot(
    snapshotId: string,
  ): Promise<SnapshotManifest> {
    await this.ensureStorage();

    const manifestPath = path.join(
      SNAPSHOT_ROOT,
      snapshotId,
      "manifest.json",
    );

    const raw = await fs.readFile(
      manifestPath,
      "utf8",
    );

    return JSON.parse(raw) as SnapshotManifest;
  }

  async restoreSnapshot(
    snapshotId: string,
    projectPath: string,
  ): Promise<void> {
    const manifest =
      await this.readSnapshot(snapshotId);

    const root = path.resolve(projectPath);

    for (const file of manifest.files) {
      const destination = path.resolve(
        root,
        file.relativePath,
      );

      if (
        destination !== root &&
        !destination.startsWith(`${root}${path.sep}`)
      ) {
        throw new Error(
          `Unsafe snapshot path: ${file.relativePath}`,
        );
      }

      await fs.mkdir(
        path.dirname(destination),
        { recursive: true },
      );

      await fs.writeFile(
        destination,
        file.content,
        "utf8",
      );
    }
  }

  async getVersionHistory(
    projectId: string,
    limit: number,
  ): Promise<SnapshotMetadata[]> {
    await this.ensureStorage();

    const entries = await fs.readdir(
      SNAPSHOT_ROOT,
      { withFileTypes: true },
    );

    const snapshots: SnapshotMetadata[] = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }

      try {
        const manifest =
          await this.readSnapshot(entry.name);

        if (manifest.projectId !== projectId) {
          continue;
        }

        snapshots.push({
          id: manifest.id,
          projectId: manifest.projectId,
          path: path.join(
            SNAPSHOT_ROOT,
            manifest.id,
          ),
          createdAt: manifest.createdAt,
          files: manifest.files.length,
        });
      } catch {
        continue;
      }
    }

    return snapshots
      .sort(
        (a, b) =>
          Date.parse(b.createdAt) -
          Date.parse(a.createdAt),
      )
      .slice(0, limit);
  }
}

export const snapshotService =
  new SnapshotService();
