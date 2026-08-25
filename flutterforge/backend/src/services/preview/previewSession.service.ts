import { randomUUID } from "node:crypto";
import { webBuildService, type WebBuildResult } from "./webBuild.service";
import {
  previewServerService,
  type PreviewServerInfo,
} from "./previewServer.service";

export type PreviewStatus =
  | "creating"
  | "building"
  | "ready"
  | "failed"
  | "stopped";

export interface PreviewSession {
  id: string;
  projectId: string;
  projectPath: string;
  buildPath: string;
  status: PreviewStatus;
  url?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
  build?: WebBuildResult;
}

export interface CreatePreviewOptions {
  projectId: string;
  projectPath: string;
  buildPath?: string;
  host?: string;
  port?: number;
}

export class PreviewSessionService {
  private readonly sessions = new Map<string, PreviewSession>();

  async create(options: CreatePreviewOptions): Promise<PreviewSession> {
    const id = randomUUID();
    const now = new Date().toISOString();

    const session: PreviewSession = {
      id,
      projectId: options.projectId,
      projectPath: options.projectPath,
      buildPath:
        options.buildPath ??
        `${options.projectPath}/build/web`,
      status: "creating",
      createdAt: now,
      updatedAt: now,
    };

    this.sessions.set(id, session);

    try {
      this.update(id, { status: "building" });

      const build = await webBuildService.build({
        projectPath: options.projectPath,
        outputPath: options.buildPath,
      });

      this.update(id, { build });

      if (!build.success) {
        this.update(id, {
          status: "failed",
          error: build.stderr || "Flutter web build failed.",
        });
        return this.getRequired(id);
      }

      const server = await previewServerService.start(id, {
        rootPath: build.outputPath,
        host: options.host,
        port: options.port,
      });

      this.update(id, {
        status: "ready",
        url: server.url,
        buildPath: build.outputPath,
      });

      return this.getRequired(id);
    } catch (error) {
      this.update(id, {
        status: "failed",
        error: error instanceof Error ? error.message : String(error),
      });
      return this.getRequired(id);
    }
  }

  async restart(id: string): Promise<PreviewSession> {
    const current = this.getRequired(id);

    await previewServerService.stop(id);

    this.update(id, {
      status: "building",
      error: undefined,
      url: undefined,
    });

    try {
      const build = await webBuildService.build({
        projectPath: current.projectPath,
        outputPath: current.buildPath,
      });

      this.update(id, { build });

      if (!build.success) {
        this.update(id, {
          status: "failed",
          error: build.stderr || "Flutter web build failed.",
        });
        return this.getRequired(id);
      }

      const server = await previewServerService.start(id, {
        rootPath: build.outputPath,
      });

      this.update(id, {
        status: "ready",
        url: server.url,
        buildPath: build.outputPath,
      });

      return this.getRequired(id);
    } catch (error) {
      this.update(id, {
        status: "failed",
        error: error instanceof Error ? error.message : String(error),
      });
      return this.getRequired(id);
    }
  }

  async stop(id: string): Promise<void> {
    await previewServerService.stop(id);
    this.update(id, {
      status: "stopped",
      url: undefined,
    });
  }

  get(id: string): PreviewSession | undefined {
    return this.sessions.get(id);
  }

  list(projectId?: string): PreviewSession[] {
    const sessions = [...this.sessions.values()];
    return projectId
      ? sessions.filter((session) => session.projectId === projectId)
      : sessions;
  }

  async remove(id: string): Promise<void> {
    await previewServerService.stop(id);
    this.sessions.delete(id);
  }

  private update(
    id: string,
    patch: Partial<PreviewSession>,
  ): PreviewSession {
    const current = this.getRequired(id);
    const updated = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };

    this.sessions.set(id, updated);
    return updated;
  }

  private getRequired(id: string): PreviewSession {
    const session = this.sessions.get(id);
    if (!session) {
      throw new Error(`Preview session ${id} does not exist.`);
    }
    return session;
  }
}

export const previewSessionService = new PreviewSessionService();
