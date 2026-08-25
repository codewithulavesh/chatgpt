import path from "node:path";
import fs from "node:fs/promises";
import { projectExportService } from "./projectExport.service";

export interface ExportOptions {
  projectId: string;
  userId: string;
  includeBuildArtifacts?: boolean;
}

export interface ExportResult {
  projectId: string;
  filePath: string;
  fileName: string;
  size: number;
}

export class ExportService {
  async exportProject(options: ExportOptions): Promise<ExportResult> {
    const result = await projectExportService.createExport({
      projectId: options.projectId,
      userId: options.userId,
      includeBuildArtifacts: options.includeBuildArtifacts ?? false,
    });

    const stat = await fs.stat(result.filePath);

    return {
      projectId: options.projectId,
      filePath: result.filePath,
      fileName: path.basename(result.filePath),
      size: stat.size,
    };
  }

  async cleanup(filePath: string): Promise<void> {
    try {
      await fs.rm(filePath, { force: true });
    } catch {
      // Cleanup must never break the request lifecycle.
    }
  }
}

export const exportService = new ExportService();
