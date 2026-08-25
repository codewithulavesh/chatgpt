import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { env } from "../../config/env";
import type { CreateProjectInput, UpdateProjectInput } from "../../schemas/project.schema";

export interface ProjectRecord {
  id: string;
  name: string;
  description?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

/** Local file-backed fallback used when Supabase is unavailable (dev/offline). */
class LocalProjectStore {
  private readonly projects = new Map<string, ProjectRecord>();
  private readonly filePath: string;
  private loaded = false;

  constructor() {
    const root = process.env.STORAGE_ROOT || path.resolve(process.cwd(), "../storage");
    this.filePath = path.join(root, "projects.json");
  }

  private async ensureLoaded(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      const raw = await fs.readFile(this.filePath, "utf-8");
      const records = JSON.parse(raw) as ProjectRecord[];
      for (const record of records) this.projects.set(record.id, record);
    } catch {
      // First run / no data yet
    }
  }

  private async flush(): Promise<void> {
    try {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      await fs.writeFile(
        this.filePath,
        JSON.stringify([...this.projects.values()], null, 2)
      );
    } catch (error) {
      console.error("[LocalProjectStore] flush failed:", error);
    }
  }

  async create(record: ProjectRecord): Promise<void> {
    await this.ensureLoaded();
    this.projects.set(record.id, record);
    await this.flush();
  }

  async findById(id: string): Promise<ProjectRecord | null> {
    await this.ensureLoaded();
    return this.projects.get(id) ?? null;
  }

  async list(): Promise<ProjectRecord[]> {
    await this.ensureLoaded();
    return [...this.projects.values()].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }

  async update(id: string, patch: Partial<ProjectRecord>): Promise<ProjectRecord | null> {
    await this.ensureLoaded();
    const existing = this.projects.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    this.projects.set(id, updated);
    await this.flush();
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    await this.ensureLoaded();
    const deleted = this.projects.delete(id);
    if (deleted) await this.flush();
    return deleted;
  }
}

const localStore = new LocalProjectStore();

function projectsRoot(): string {
  return env.PROJECTS_ROOT || path.resolve(process.cwd(), "../projects");
}

async function trySupabaseCreate(input: CreateProjectInput & { userId: string }): Promise<ProjectRecord | null> {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  try {
    const { projectRepository } = await import("../../repositories/project.repository");
    const row = await projectRepository.create(input.userId, input);
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at ?? row.created_at,
    };
  } catch {
    return null;
  }
}

export class ProjectService {
  async create(input: CreateProjectInput & { userId: string; requestId?: string }): Promise<ProjectRecord> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const localRecord: ProjectRecord = {
      id,
      name: input.name,
      description: input.description ?? null,
      status: "active",
      createdAt: now,
      updatedAt: now,
    };

    // Try Supabase first; fall back to the local store for dev/offline use.
    const record = (await trySupabaseCreate(input)) ?? localRecord;

    // Ensure the on-disk project directory exists.
    const dir = path.join(projectsRoot(), record.id);
    await fs.mkdir(dir, { recursive: true });

    if (record === localRecord) await localStore.create(localRecord);

    return record;
  }

  async list(_params: { userId: string; cursor?: string; limit: number }): Promise<ProjectRecord[]> {
    try {
      const { projectRepository } = await import("../../repositories/project.repository");
      const rows = await projectRepository.list(_params.userId);
      return rows.map((row: Record<string, unknown>) => ({
        id: row.id as string,
        name: row.name as string,
        description: (row.description as string | null) ?? null,
        status: (row.status as string) ?? "active",
        createdAt: (row.created_at as string) ?? "",
        updatedAt: (row.updated_at as string) ?? "",
      }));
    } catch {
      return localStore.list();
    }
  }

  async get(params: { projectId: string; userId: string }): Promise<ProjectRecord | null> {
    try {
      const { projectRepository } = await import("../../repositories/project.repository");
      const row = await projectRepository.findById(params.userId, params.projectId);
      if (row) {
        return {
          id: row.id,
          name: row.name,
          description: row.description,
          status: row.status,
          createdAt: row.created_at,
          updatedAt: row.updated_at ?? row.created_at,
        };
      }
    } catch {
      // fall through to local store
    }
    return localStore.findById(params.projectId);
  }

  async update(
    params: { projectId: string; userId: string } & Partial<UpdateProjectInput>
  ): Promise<ProjectRecord> {
    const { projectId, userId, ...input } = params;
    try {
      const { projectRepository } = await import("../../repositories/project.repository");
      const row = await projectRepository.update(userId, projectId, input as UpdateProjectInput);
      return {
        id: row.id,
        name: row.name,
        description: row.description,
        status: row.status,
        createdAt: row.created_at,
        updatedAt: row.updated_at ?? row.created_at,
      };
    } catch {
      const updated = localStore.update(projectId, {
        name: input.name,
        description: input.description ?? undefined,
        status: input.status,
      });
      if (!updated) throw new Error("Project not found");
      return updated;
    }
  }

  async remove(params: { projectId: string; userId: string; requestId?: string }): Promise<void> {
    try {
      const { projectRepository } = await import("../../repositories/project.repository");
      await projectRepository.delete(params.userId, params.projectId);
    } catch {
      // Ignore DB failure — still remove locally/disk
    }
    localStore.delete(params.projectId);

    const dir = path.join(projectsRoot(), params.projectId);
    await fs.rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

export const projectService = new ProjectService();