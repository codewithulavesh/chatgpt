export type ViewMode = "preview" | "files" | "code" | "database";
export type DeviceMode = "mobile" | "tablet" | "desktop";
export type PromptMode = "build" | "agent" | "chat" | "visual" | "repair";
export type GenerationStatus = "idle" | "running" | "completed" | "failed";
export type PreviewStatus = "idle" | "building" | "ready" | "error";

export interface AgentStep {
  id: string;
  action: string;
  description: string;
  status: "pending" | "running" | "completed" | "failed";
  path?: string;
  output?: string;
  durationMs?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  mode?: PromptMode;
  steps?: AgentStep[];
  filesChanged?: string[];
  status?: "thinking" | "generating" | "analyzing" | "ready" | "error";
}

export interface ProjectFile {
  path: string;
  content: string;
  language?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  branch: string;
  flutterVersion: string;
  updatedAt: string;
  routes: string[];
}
