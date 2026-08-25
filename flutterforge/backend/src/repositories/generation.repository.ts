import { supabaseService } from "../services/supabase/supabase.service";

export interface GenerationRecord {
  id: string;
  projectId: string;
  versionId?: string;
  status?: string;
  createdAt?: string;
  startedAt?: string;
  completedAt?: string;
  result?: unknown;
  error?: string;
  [key: string]: unknown;
}

class GenerationRepository {
  private get client() {
    return supabaseService.client;
  }

  async create(
    record: GenerationRecord,
  ): Promise<GenerationRecord> {
    const { data, error } = await this.client
      .from("generations")
      .insert({
        id: record.id,
        project_id: record.projectId,
        version_id: record.versionId,
        status: record.status ?? "created",
        created_at: record.createdAt ?? new Date().toISOString(),
        started_at: record.startedAt,
        completed_at: record.completedAt,
        result: record.result,
        error: record.error,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create generation: ${error.message}`);
    }

    return data as GenerationRecord;
  }

  async update(
    generationId: string,
    updates: Partial<GenerationRecord>,
  ): Promise<void> {
    const { error } = await this.client
      .from("generations")
      .update(updates)
      .eq("id", generationId);

    if (error) {
      throw new Error(`Failed to update generation: ${error.message}`);
    }
  }

  async findById(
    generationId: string,
  ): Promise<GenerationRecord | null> {
    const { data, error } = await this.client
      .from("generations")
      .select("*")
      .eq("id", generationId)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to fetch generation: ${error.message}`);
    }

    return data as GenerationRecord | null;
  }
}

export const generationRepository = new GenerationRepository();
