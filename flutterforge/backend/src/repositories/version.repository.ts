import {
  supabaseService,
} from "../services/supabase/supabase.service";

export interface VersionRecord {
  id: string;
  projectId: string;
  generationId?: string;
  message: string;
  author: string;
  snapshotId: string;
  gitCommit?: string;
  filesChanged: number;
  createdAt: string;
  status:
    | "created"
    | "failed"
    | "rolled_back";
}

function toDatabase(
  version: VersionRecord,
) {
  return {
    id: version.id,
    project_id: version.projectId,
    generation_id: version.generationId,
    message: version.message,
    author: version.author,
    snapshot_id: version.snapshotId,
    git_commit: version.gitCommit,
    files_changed: version.filesChanged,
    created_at: version.createdAt,
    status: version.status,
  };
}

function fromDatabase(
  row: Record<string, unknown>,
): VersionRecord {
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    generationId:
      row.generation_id
        ? String(row.generation_id)
        : undefined,
    message: String(row.message ?? ""),
    author: String(row.author ?? "agent"),
    snapshotId: String(row.snapshot_id),
    gitCommit:
      row.git_commit
        ? String(row.git_commit)
        : undefined,
    filesChanged: Number(
      row.files_changed ?? 0,
    ),
    createdAt: String(
      row.created_at ??
        new Date().toISOString(),
    ),
    status: (
      row.status ?? "created"
    ) as VersionRecord["status"],
  };
}

class VersionRepository {
  async create(
    version: VersionRecord,
  ): Promise<VersionRecord> {
    const client =
      supabaseService.getClient();

    const { data, error } =
      await client
        .from("versions")
        .insert(toDatabase(version))
        .select()
        .single();

    if (error) {
      throw new Error(
        `Failed to create version: ${error.message}`,
      );
    }

    return fromDatabase(
      data as Record<string, unknown>,
    );
  }

  async findById(
    projectId: string,
    versionId: string,
  ): Promise<VersionRecord | null> {
    const client =
      supabaseService.getClient();

    const { data, error } =
      await client
        .from("versions")
        .select("*")
        .eq("id", versionId)
        .eq("project_id", projectId)
        .maybeSingle();

    if (error) {
      throw new Error(
        `Failed to fetch version: ${error.message}`,
      );
    }

    return data
      ? fromDatabase(
          data as Record<string, unknown>,
        )
      : null;
  }

  async findLatest(
    projectId: string,
  ): Promise<VersionRecord | null> {
    const client =
      supabaseService.getClient();

    const { data, error } =
      await client
        .from("versions")
        .select("*")
        .eq("project_id", projectId)
        .eq("status", "created")
        .order("created_at", {
          ascending: false,
        })
        .limit(1)
        .maybeSingle();

    if (error) {
      throw new Error(
        `Failed to fetch latest version: ${error.message}`,
      );
    }

    return data
      ? fromDatabase(
          data as Record<string, unknown>,
        )
      : null;
  }

  async list(
    projectId: string,
    limit = 50,
  ): Promise<VersionRecord[]> {
    const client =
      supabaseService.getClient();

    const safeLimit = Math.min(
      Math.max(limit, 1),
      100,
    );

    const { data, error } =
      await client
        .from("versions")
        .select("*")
        .eq("project_id", projectId)
        .order("created_at", {
          ascending: false,
        })
        .limit(safeLimit);

    if (error) {
      throw new Error(
        `Failed to list versions: ${error.message}`,
      );
    }

    return (
      data as Record<string, unknown>[]
    ).map(fromDatabase);
  }

  async markRolledBack(
    projectId: string,
    versionId: string,
  ): Promise<void> {
    const client =
      supabaseService.getClient();

    const { error } =
      await client
        .from("versions")
        .update({
          status: "rolled_back",
        })
        .eq("id", versionId)
        .eq("project_id", projectId);

    if (error) {
      throw new Error(
        `Failed to mark version as rolled back: ${error.message}`,
      );
    }
  }
}

export const versionRepository =
  new VersionRepository();
