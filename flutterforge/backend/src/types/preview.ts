export type PreviewStatus =
  | "stopped"
  | "starting"
  | "running"
  | "failed";

export interface PreviewSession {
  id: string;
  projectId: string;
  status: PreviewStatus;
  url: string | null;
  port: number | null;
  createdAt: string;
}
