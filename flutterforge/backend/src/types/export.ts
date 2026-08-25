export interface ExportResult {
  projectId: string;
  filename: string;
  path: string;
  size: number;
}

export interface ExportResponse {
  projectId: string;
  filename: string;
  size: number;
  downloadUrl: string;
}
