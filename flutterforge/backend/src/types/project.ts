export type ProjectStatus =
  | "creating"
  | "ready"
  | "generating"
  | "building"
  | "failed"
  | "archived";

export interface Project {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  rootPath: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  name: string;
  description?: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  status?: ProjectStatus;
}
