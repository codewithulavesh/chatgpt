import { supabaseService } from "./supabase.service";

export class GenerationRepository {
  async create(userId: string, projectId: string, input: Record<string, unknown>) {
    const { data, error } = await supabaseService.client
      .from("generations")
      .insert({ user_id: userId, project_id: projectId, ...input })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async update(id: string, patch: Record<string, unknown>) {
    const { data, error } = await supabaseService.client
      .from("generations")
      .update(patch)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async findById(userId: string, id: string) {
    const { data, error } = await supabaseService.client
      .from("generations")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }
}

export const generationRepository = new GenerationRepository();
