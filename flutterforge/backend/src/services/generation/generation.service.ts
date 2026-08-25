import { randomUUID } from "node:crypto";
import { agentService, type AgentRequest, type AgentResult } from "../agent/agent.service";
import { ensureProject } from "../agent/tools/_base";

export interface GenerationCreateInput {
  projectId: string;
  prompt: string;
  userId: string;
  conversationId?: string;
  model?: string;
  metadata?: Record<string, unknown>;
  requestId: string;
}

export type GenerationStatus =
  | "created"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";

export interface AgentResultPayload {
  success: boolean;
  iterations?: number;
  changedFiles?: string[];
  errors?: string[];
  warnings?: string[];
  summary?: string;
}

export interface GenerationResponse {
  id: string;
  projectId: string;
  status: GenerationStatus;
  prompt: string;
  result?: AgentResultPayload;
  error?: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

/** In-memory store — primary for dev/offline, mirror of best-effort Supabase writes. */
class LocalGenerationStore {
  private readonly generations = new Map<string, GenerationResponse>();

  set(record: GenerationResponse): void {
    this.generations.set(record.id, record);
  }

  get(id: string): GenerationResponse | null {
    return this.generations.get(id) ?? null;
  }

  patch(id: string, updates: Partial<GenerationResponse>): void {
    const existing = this.generations.get(id);
    if (!existing) return;
    this.generations.set(id, { ...existing, ...updates });
  }
}

const localStore = new LocalGenerationStore();

async function trySupabaseCreate(record: GenerationResponse): Promise<void> {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  try {
    const { generationRepository } = await import("../../repositories/generation.repository");
    await generationRepository.create({
      id: record.id,
      projectId: record.projectId,
      status: record.status,
      createdAt: record.createdAt,
    });
  } catch {
    // Best-effort only
  }
}

async function trySupabaseUpdate(
  generationId: string,
  updates: Partial<GenerationResponse>
): Promise<void> {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  try {
    const { generationRepository } = await import("../../repositories/generation.repository");
    await generationRepository.update(generationId, {
      status: updates.status,
      startedAt: updates.startedAt,
      completedAt: updates.completedAt,
      result: updates.result,
      error: updates.error,
    });
  } catch {
    // Best-effort only
  }
}

function mapAgentResult(result: AgentResult): AgentResultPayload {
  return {
    success: result.success,
    iterations: result.iterations,
    changedFiles: result.changedFiles,
    errors: result.errors,
    warnings: result.warnings,
    summary: result.summary,
  };
}

export class GenerationService {
  async create(input: GenerationCreateInput): Promise<GenerationResponse> {
    await ensureProject(input.projectId);

    const generationId = randomUUID();
    const now = new Date().toISOString();

    const response: GenerationResponse = {
      id: generationId,
      projectId: input.projectId,
      status: "created",
      prompt: input.prompt,
      createdAt: now,
    };

    localStore.set(response);
    await trySupabaseCreate(response);

    // Fire-and-forget agent run; clients poll GET /generation/:id.
    void this.runGeneration(input, generationId).catch((error) => {
      console.error("[GenerationService] Unexpected runner failure:", error);
    });

    return response;
  }

  private async runGeneration(
    input: GenerationCreateInput,
    generationId: string
  ): Promise<void> {
    this.applyUpdate(generationId, {
      status: "running",
      startedAt: new Date().toISOString(),
    });
    await trySupabaseUpdate(generationId, { status: "running" });

    try {
      const agentRequest: AgentRequest = {
        projectId: input.projectId,
        prompt: input.prompt,
        userId: input.userId,
        maxIterations: 20,
        autoRepair: true,
        validate: true,
      };

      const result = await agentService.run(agentRequest);
      const payload = mapAgentResult(result);

      this.applyUpdate(generationId, {
        status: result.success ? "completed" : "failed",
        result: payload,
        error: result.success ? undefined : result.errors.join("; "),
        completedAt: new Date().toISOString(),
      });
      await trySupabaseUpdate(generationId, {
        status: result.success ? "completed" : "failed",
        result: payload,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.applyUpdate(generationId, {
        status: "failed",
        error: message,
        completedAt: new Date().toISOString(),
      });
      await trySupabaseUpdate(generationId, { status: "failed", error: message });
    }
  }

  async get(generationId: string, _userId: string): Promise<GenerationResponse | null> {
    return localStore.get(generationId);
  }

  async cancel(generationId: string, _userId: string): Promise<{ cancelled: boolean }> {
    const record = localStore.get(generationId);
    if (!record) return { cancelled: false };

    if (record.status === "running" || record.status === "created") {
      this.applyUpdate(generationId, {
        status: "cancelled",
        completedAt: new Date().toISOString(),
      });
      await trySupabaseUpdate(generationId, { status: "cancelled" });
    }

    return { cancelled: true };
  }

  private applyUpdate(generationId: string, updates: Partial<GenerationResponse>): void {
    localStore.patch(generationId, updates);
  }
}

export const generationService = new GenerationService();