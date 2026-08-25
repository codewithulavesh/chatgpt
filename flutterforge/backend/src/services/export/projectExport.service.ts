import path from "node:path";
import fs from "node:fs/promises";
import { zipService } from "./zip.service";

const PROJECTS_ROOT =
  process.env.PROJECTS_ROOT ||
  path.resolve(process.cwd(), "../projects");

const EXPORT_ROOT =
  process.env.EXPORTS_ROOT ||
  path.resolve(process.cwd(), "../exports");

const EXCLUDED = new Set([
  ".git",
  ".dart_tool",
  "build",
  ".idea",
  ".vscode",
  "node_modules",
  ".DS_Store",
  "Thumbs.db",
]);

export interface ProjectExportOptions {
  projectId: string;
  userId: string;
  includeBuildArtifacts: boolean;
}

export interface ProjectExportResult {
  filePath: string;
}

function safeSegment(value: string): string {
  if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
    throw new Error("Invalid project identifier");
  }

  return value;
}

async function copyProject(
  source: string,
  destination: string,
): Promise<void> {
  const entries = await fs.readdir(source, { withFileTypes: true });

  await fs.mkdir(destination, { recursive: true });

  for (const entry of entries) {
    if (EXCLUDED.has(entry.name)) {
      continue;
    }

    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);

    if (entry.isDirectory()) {
      await copyProject(sourcePath, destinationPath);
      continue;
    }

    if (entry.isFile()) {
      await fs.copyFile(sourcePath, destinationPath);
    }
  }
}

export class ProjectExportService {
  async createExport(
    options: ProjectExportOptions,
  ): Promise<ProjectExportResult> {
    const projectId = safeSegment(options.projectId);

    const projectPath = path.resolve(PROJECTS_ROOT, projectId);

    const root = path.resolve(PROJECTS_ROOT);

    if (!projectPath.startsWith(`${root}${path.sep}`)) {
      throw new Error("Invalid project path");
    }

    const stat = await fs.stat(projectPath).catch(() => null);

    if (!stat?.isDirectory()) {
      throw new Error("Project does not exist");
    }

    await fs.mkdir(EXPORT_ROOT, {
      recursive: true,
    });

    const stagingDirectory = await fs.mkdtemp(
      path.join(EXPORT_ROOT, `.staging-${projectId}-`),
    );

    try {
      const destination = path.join(
        stagingDirectory,
        projectId,
      );

      await copyProject(projectPath, destination);

      const output = path.join(
        EXPORT_ROOT,
        `${projectId}-${Date.now()}.zip`,
      );

      await zipService.createZip(
        destination,
        output,
        options.includeBuildArtifacts,
      );

      return {
        filePath: output,
      };
    } finally {
      await fs.rm(stagingDirectory, {
        recursive: true,
        force: true,
      });
    }
  }
}

export const projectExportService = new ProjectExportService();
