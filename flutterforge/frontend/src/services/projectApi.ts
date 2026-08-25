import { api } from "./api";

export interface ProjectData {
  id: string;
  name: string;
  description?: string;
  flutterVersion?: string;
  createdAt: string;
  updatedAt: string;
}

export const projectApi = {
  async list(): Promise<ProjectData[]> {
    try {
      const res = await api.get<{ data: ProjectData[] }>("/projects");
      return res.data || [];
    } catch {
      return [];
    }
  },

  async get(id: string): Promise<ProjectData> {
    const res = await api.get<{ data: ProjectData }>(`/projects/${id}`);
    return res.data;
  },

  async create(name: string, description?: string): Promise<ProjectData> {
    const res = await api.post<{ data: ProjectData }>("/projects", {
      name,
      description,
    });
    return res.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },
};
