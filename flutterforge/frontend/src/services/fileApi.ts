import { api } from "./api";

export interface FileItem {
  path: string;
  type: "file" | "directory";
  size?: number;
}

export const fileApi = {
  async getTree(projectId: string): Promise<FileItem[]> {
    try {
      const res = await api.get<{ data: FileItem[] }>(`/files/${projectId}/tree`);
      return res.data || [];
    } catch {
      return [];
    }
  },

  async readFile(projectId: string, filePath: string): Promise<string> {
    const res = await api.get<{ data: { content: string } }>(
      `/files/${projectId}/read?path=${encodeURIComponent(filePath)}`
    );
    return res.data?.content || "";
  },

  async writeFile(projectId: string, filePath: string, content: string): Promise<void> {
    await api.post(`/files/${projectId}/write`, {
      path: filePath,
      content,
    });
  },

  async deleteFile(projectId: string, filePath: string): Promise<void> {
    await api.delete(`/files/${projectId}/delete?path=${encodeURIComponent(filePath)}`);
  },
};
