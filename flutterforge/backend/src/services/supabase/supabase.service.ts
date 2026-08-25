import { createClient, SupabaseClient } from "@supabase/supabase-js";

export class SupabaseService {
  private _client: SupabaseClient | null = null;

  get client(): SupabaseClient {
    if (!this._client) {
      const url = process.env.SUPABASE_URL;
      const key =
        process.env.SUPABASE_SERVICE_ROLE_KEY ??
        process.env.SUPABASE_ANON_KEY;

      if (!url || !key) {
        throw new Error(
          "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured"
        );
      }

      this._client = createClient(url, key, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
        db: { schema: "public" },
      });
    }
    return this._client;
  }
}

export const supabaseService = new SupabaseService();