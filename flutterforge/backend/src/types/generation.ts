export type GenerationStatus =
  | "queued"
  | "planning"
  | "generating"
  | "validating"
  | "building"
  | "completed"
  | "failed"
  | "cancelled";

export interface Generation {
  id: string;
  projectId: string;
  prompt: string;
  status: GenerationStatus;
  startedAt: string | null;
  completedAt: string | null;
  error: string | null;
}
