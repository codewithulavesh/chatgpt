export type FileKind = "file" | "directory";

export interface ProjectFile {
  path: string;
  name: string;
  kind: FileKind;
  size: number;
  modifiedAt: string;
}

export interface FileContent {
  path: string;
  content: string;
  size: number;
  encoding: "utf8";
}

export interface FileChange {
  path: string;
  operation: "create" | "update" | "delete";
  content?: string;
}
