import { supabase } from "../services/supabase/supabase.service";
import type { Asset } from "../types/asset";

export class AssetRepository {
  async create(asset: Asset): Promise<Asset> {
    const { data, error } = await supabase
      .from("assets")
      .insert({
        id: asset.id,
        project_id: asset.projectId,
        filename: asset.filename,
        path: asset.path,
        mime_type: asset.mimeType,
        size: asset.size,
        sha256: asset.sha256 ?? null,
      })
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return this.map(data);
  }

  async findById(
    projectId: string,
    assetId: string,
  ): Promise<Asset | null> {
    const { data, error } = await supabase
      .from("assets")
      .select("*")
      .eq("project_id", projectId)
      .eq("id", assetId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data ? this.map(data) : null;
  }

  async list(projectId: string): Promise<Asset[]> {
    const { data, error } = await supabase
      .from("assets")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return (data ?? []).map((row) => this.map(row));
  }

  async delete(
    projectId: string,
    assetId: string,
  ): Promise<void> {
    const { error } = await supabase
      .from("assets")
      .delete()
      .eq("project_id", projectId)
      .eq("id", assetId);

    if (error) {
      throw error;
    }
  }

  private map(row: any): Asset {
    return {
      id: row.id,
      projectId: row.project_id,
      filename: row.filename,
      path: row.path,
      mimeType: row.mime_type,
      size: row.size,
      sha256: row.sha256 ?? undefined,
      createdAt: row.created_at ?? undefined,
      updatedAt: row.updated_at ?? undefined,
    };
  }
}
