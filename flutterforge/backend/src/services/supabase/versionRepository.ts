import { supabaseService } from "./supabase.service";

export class VersionRepository {
  async create(userId: string, projectId: string, payload: Record<string, unknown>) {
    const { data, error } = await supabaseService.client
      .from("versions")
      .insert({ user_id: userId, project_id: projectId, ...payload })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async list(userId: string, projectId: string) {
    const { data, error } = await supabaseService.client
      .from("versions")
      .select("*")
      .eq("user_id", userId)
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
  }
}

export const versionRepository = new VersionRepository();
