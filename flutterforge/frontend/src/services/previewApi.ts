import { api } from "./api";

export interface PreviewSessionData {
  projectId: string;
  sessionId: string;
  status: "building" | "ready" | "error";
  url?: string;
  error?: string;
  builtAt?: string;
}

export const previewApi = {
  /** Kick off a build without waiting — returns current status immediately */
  async start(projectId: string): Promise<PreviewSessionData> {
    const res = await api.post<{ data: PreviewSessionData }>("/preview", {
      projectId,
    });
    return res.data;
  },

  /** Current preview status for a project */
  async getStatus(projectId: string): Promise<PreviewSessionData> {
    const res = await api.get<{ data: PreviewSessionData }>(
      `/preview/project/${projectId}`
    );
    return res.data;
  },

  /** Rebuild and wait for completion (long-running) */
  async build(projectId: string): Promise<PreviewSessionData> {
    const res = await api.post<{ data: PreviewSessionData }>(
      `/preview/project/${projectId}/build`
    );
    return res.data;
  },

  /** Rebuild after file changes; index.html is served no-cache */
  async hotReload(projectId: string): Promise<PreviewSessionData> {
    const res = await api.post<{ data: PreviewSessionData }>(
      `/preview/project/${projectId}/hot-reload`
    );
    return res.data;
  },

  async stop(projectId: string): Promise<void> {
    await api.delete(`/preview/project/${projectId}`);
  },
};