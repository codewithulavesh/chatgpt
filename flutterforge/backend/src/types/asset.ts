export interface Asset {
  id: string;
  projectId: string;
  filename: string;
  path: string;
  mimeType: string;
  size: number;
  sha256?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AssetMetadata {
  id: string;
  projectId: string;
  filename: string;
  path: string;
  mimeType: string;
  size: number;
  sha256?: string;
}
