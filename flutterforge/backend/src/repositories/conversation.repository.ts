import { supabaseService } from "../services/supabase/supabase.service";

export class ConversationRepository {
  async list(userId: string, projectId: string, limit = 100) {
    const { data, error } = await supabaseService.client
      .from("messages")
      .select("*")
      .eq("user_id", userId)
      .eq("project_id", projectId)
      .order("created_at", { ascending: true })
      .limit(Math.min(limit, 500));

    if (error) throw error;
    return data ?? [];
  }

  async create(
    userId: string,
    projectId: string,
    role: "user" | "assistant" | "system" | "tool",
    content: string,
    metadata: Record<string, unknown> = {},
  ) {
    const { data, error } = await supabaseService.client
      .from("messages")
      .insert({
        user_id: userId,
        project_id: projectId,
        role,
        content,
        metadata,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

export const conversationRepository = new ConversationRepository();
