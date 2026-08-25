import { randomUUID } from "node:crypto";
import path from "node:path";
import { webBuildService } from "./webBuild.service";
import {
  previewServerService,
  type PreviewServerInfo,
} from "./previewServer.service";
import { env } from "../../config/env";

export interface ProjectPreviewInfo {
  projectId: string;
  sessionId: string;
  status: "building" | "ready" | "error";
  url?: string;
  error?: string;
  builtAt?: string;
}

interface PreviewEntry {
  info: ProjectPreviewInfo;
  building: Promise<ProjectPreviewInfo> | null;
}

export class ProjectPreviewService {
  private readonly entries = new Map<string, PreviewEntry>();

  private projectsRoot(): string {
    return env.PROJECTS_ROOT || path.resolve(process.cwd(), "../projects");
  }

  getStatus(projectId: string): ProjectPreviewInfo {
    const entry = this.entries.get(projectId);
    if (entry) return { ...entry.info };
    return { projectId, sessionId: "", status: "building" };
  }

  /**
   * Build the Flutter web bundle for the project and (re)start its preview
   * server. Concurrent calls for the same project share one build.
   */
  async build(projectId: string): Promise<ProjectPreviewInfo> {
    const existing = this.entries.get(projectId);
    if (existing?.building) return existing.building;

    const promise = this.runBuild(projectId).finally(() => {
      const entry = this.entries.get(projectId);
      if (entry) entry.building = null;
    });

    this.ensureEntry(projectId).building = promise;
    return promise;
  }

  /** Rebuild without waiting on dedupe — used by hot-reload. */
  async hotReload(projectId: string): Promise<ProjectPreviewInfo> {
    // If a server is already serving, a rebuild of the output directory is
    // enough — index.html is served no-cache so a browser refresh picks it up.
    return this.build(projectId);
  }

  async stop(projectId: string): Promise<void> {
    const entry = this.entries.get(projectId);
    if (!entry) return;
    if (entry.info.sessionId) {
      await previewServerService.stop(entry.info.sessionId);
    }
    this.entries.delete(projectId);
  }

  private ensureEntry(projectId: string): PreviewEntry {
    let entry = this.entries.get(projectId);
    if (!entry) {
      entry = {
        info: { projectId, sessionId: randomUUID(), status: "building" },
        building: null,
      };
      this.entries.set(projectId, entry);
    }
    return entry;
  }

  private async runBuild(projectId: string): Promise<ProjectPreviewInfo> {
    const entry = this.ensureEntry(projectId);
    entry.info = { ...entry.info, status: "building", error: undefined };

    try {
      const projectPath = path.join(this.projectsRoot(), projectId);

      const build = await webBuildService.build({ projectPath });
      if (!build.success) {
        const message =
          build.stderr.trim().split("\n").slice(-5).join("\n") ||
          "flutter build web failed";
        entry.info = { ...entry.info, status: "error", error: message };
        return { ...entry.info };
      }

      // Restart server against fresh output
      if (entry.info.sessionId) {
        await previewServerService.stop(entry.info.sessionId);
      }
      const sessionId = randomUUID();
      const server: PreviewServerInfo = await previewServerService.start(
        sessionId,
        { rootPath: build.outputPath }
      );

      entry.info = {
        ...entry.info,
        sessionId,
        status: "ready",
        url: server.url,
        builtAt: new Date().toISOString(),
      };
      return { ...entry.info };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error);
      entry.info = { ...entry.info, status: "error", error: message };
      return { ...entry.info };
    }
  }
}

export const projectPreviewService = new ProjectPreviewService();