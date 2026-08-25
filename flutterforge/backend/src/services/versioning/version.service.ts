import { randomUUID } from "node:crypto";
import { snapshotService } from "./snapshot.service";
import { diffService } from "./diff.service";
import { rollbackService } from "./rollback.service";
import { gitService } from "./git.service";
import {
  generationRepository,
  versionRepository,
} from "../../repositories";

export interface CreateVersionInput {
  projectId: string;
  projectPath: string;
  message: string;
  author?: string;
  generationId?: string;
}

export interface VersionMetadata {
  id: string;
  projectId: string;
  generationId?: string;
  message: string;
  author: string;
  snapshotId: string;
  gitCommit?: string;
  filesChanged: number;
  createdAt: string;
  status: "created" | "failed" | "rolled_back";
}

class VersionService {
  async createVersion(
    input: CreateVersionInput,
  ): Promise<VersionMetadata> {
    const versionId = randomUUID();
    const author = input.author ?? "agent";

    const snapshot = await snapshotService.createSnapshot({
      id: versionId,
      projectId: input.projectId,
      projectPath: input.projectPath,
    });

    let gitCommit: string | undefined;

    // Git is optional. Snapshots remain the primary recovery mechanism.
    if (await gitService.isRepository(input.projectPath)) {
      gitCommit = await gitService.commit(
        input.projectPath,
        input.message,
      );
    }

    const diff = await diffService.getWorkingTreeDiff(
      input.projectPath,
    );

    const version: VersionMetadata = {
      id: versionId,
      projectId: input.projectId,
      generationId: input.generationId,
      message: input.message,
      author,
      snapshotId: snapshot.id,
      gitCommit,
      filesChanged: diff.files.length,
      createdAt: new Date().toISOString(),
      status: "created",
    };

    await versionRepository.create(version);

    if (input.generationId) {
      await generationRepository.attachVersion(
        input.generationId,
        versionId,
      );
    }

    return version;
  }

  async getVersion(
    projectId: string,
    versionId: string,
  ): Promise<VersionMetadata> {
    const version = await versionRepository.findById(
      projectId,
      versionId,
    );

    if (!version) {
      throw new Error("Version not found");
    }

    return version;
  }

  async getHistory(
    projectId: string,
    limit = 50,
  ): Promise<VersionMetadata[]> {
    const safeLimit = Math.min(Math.max(limit, 1), 100);

    return versionRepository.list(projectId, safeLimit);
  }

  async diff(
    projectId: string,
    versionId: string,
    projectPath: string,
  ) {
    const version = await this.getVersion(projectId, versionId);

    return diffService.compareSnapshotWithProject(
      version.snapshotId,
      projectPath,
    );
  }

  async rollback(
    projectId: string,
    versionId: string,
    projectPath: string,
  ): Promise<void> {
    const version = await this.getVersion(projectId, versionId);

    await rollbackService.rollbackToSnapshot({
      projectId,
      projectPath,
      snapshotId: version.snapshotId,
    });

    await versionRepository.markRolledBack(
      projectId,
      versionId,
    );
  }

  async restoreLatest(
    projectId: string,
    projectPath: string,
  ): Promise<void> {
    const latest = await versionRepository.findLatest(
      projectId,
    );

    if (!latest) {
      throw new Error("No versions available");
    }

    await rollbackService.rollbackToSnapshot({
      projectId,
      projectPath,
      snapshotId: latest.snapshotId,
    });
  }
}

export const versionService = new VersionService();
