import { api } from "./api";
import type { PromptMode } from "../types";

export interface GenerationRequest {
  projectId: string;
  prompt: string;
  userId?: string;
  mode?: PromptMode;
  selectedElement?: {
    widgetType: string;
    properties: Record<string, any>;
    path: string;
    line: number;
  };
}

export interface GenerationResult {
  id: string;
  projectId: string;
  status: "created" | "running" | "completed" | "failed";
  prompt: string;
  result?: {
    success: boolean;
    changedFiles: string[];
    errors: string[];
    summary: string;
  };
  error?: string;
}

export const generationApi = {
  async trigger(req: GenerationRequest): Promise<GenerationResult> {
    const res = await api.post<{ data: GenerationResult }>("/generation", {
      projectId: req.projectId,
      prompt: req.prompt,
      userId: req.userId || "user-1",
      requestId: `req-${Date.now()}`,
      metadata: {
        mode: req.mode,
        selectedElement: req.selectedElement,
      },
    });
    return res.data;
  },

  async getStatus(id: string): Promise<GenerationResult> {
    const res = await api.get<{ data: GenerationResult }>(`/generation/${id}`);
    return res.data;
  },
};
