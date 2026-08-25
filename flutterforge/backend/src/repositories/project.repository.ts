import { supabaseService } from "../services/supabase/supabase.service";
import type { CreateProjectInput, UpdateProjectInput } from "../schemas/project.schema";

export class ProjectRepository {
  async create(userId: string, input: CreateProjectInput) {
    const { data, error } = await supabaseService.client
      .from("projects")
      .insert({
        user_id: userId,
        name: input.name,
        description: input.description ?? null,
        flutter_version: input.flutterVersion ?? null,
        status: "active",
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async findById(userId: string, id: string) {
    const { data, error } = await supabaseService.client
      .from("projects")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async list(userId: string) {
    const { data, error } = await supabaseService.client
      .from("projects")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
  }

  async update(userId: string, id: string, input: UpdateProjectInput) {
    const payload: Record<string, unknown> = {};
    if (input.name !== undefined) payload.name = input.name;
    if (input.description !== undefined) payload.description = input.description;
    if (input.status !== undefined) payload.status = input.status;

    const { data, error } = await supabaseService.client
      .from("projects")
      .update(payload)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(userId: string, id: string) {
    const { error } = await supabaseService.client
      .from("projects")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
  }
}

export const projectRepository = new ProjectRepository();
