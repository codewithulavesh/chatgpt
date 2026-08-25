import { supabaseService } from "./supabase.service";

export class SchemaService {
  async healthCheck() {
    const { error } = await supabaseService.client
      .from("projects")
      .select("id")
      .limit(1);

    return { ok: !error, error: error?.message ?? null };
  }
}

export const schemaService = new SchemaService();
