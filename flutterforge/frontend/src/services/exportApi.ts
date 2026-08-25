import { api } from "./api";

export const exportApi = {
  async exportZip(projectId: string): Promise<Blob> {
    const response = await fetch(`/api/v1/export/${projectId}/zip`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token") || "dev-token"}`,
      },
    });
    return response.blob();
  },

  async pushGithub(projectId: string, repoName: string, token: string): Promise<{ success: boolean; url: string }> {
    const res = await api.post<{ data: { success: boolean; url: string } }>("/export/github", {
      projectId,
      repoName,
      token,
    });
    return res.data;
  },
};
