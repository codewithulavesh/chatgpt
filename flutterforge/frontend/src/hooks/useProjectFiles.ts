import { useState, useCallback, useEffect, useRef } from "react";
import { fileApi } from "../services/fileApi";
import { ProjectFile } from "../types";

interface UseProjectFilesReturn {
  files: ProjectFile[];
  openFiles: string[];
  activeFile: string | null;
  openFile: (path: string) => void;
  closeFile: (path: string) => void;
  updateFileContent: (path: string, content: string) => void;
  refreshFiles: (changedFiles?: string[]) => Promise<void>;
  saveFile: (path: string) => Promise<void>;
}

export const useProjectFiles = (projectId: string): UseProjectFilesReturn => {
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [openFiles, setOpenFiles] = useState<string[]>([]);
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadFiles = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    try {
      const items = await fileApi.getTree(projectId);
      const flatFiles: ProjectFile[] = items
        .filter((item) => item.type === "file")
        .map((item) => ({
          path: item.path,
          content: "",
          language: getLanguageFromPath(item.path),
        }));
      setFiles(flatFiles);
    } catch (error) {
      console.error("[useProjectFiles] Failed to load files:", error);
      setFiles([]);
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const filesRef = useRef(files);
  filesRef.current = files;

  const openFile = useCallback(
    async (path: string) => {
      setOpenFiles((prev) => (prev.includes(path) ? prev : [...prev, path]));
      setActiveFile(path);

      // Lazily fetch content if not loaded yet
      const existing = filesRef.current.find((f) => f.path === path);
      if (existing && existing.content) return;

      try {
        const content = await fileApi.readFile(projectId, path);
        setFiles((current) =>
          current.map((f) => (f.path === path ? { ...f, content } : f))
        );
      } catch {
        setFiles((current) =>
          current.map((f) =>
            f.path === path
              ? { ...f, content: "// Failed to load file content" }
              : f
          )
        );
      }
    },
    [projectId]
  );

  const closeFile = useCallback(
    (path: string) => {
      setOpenFiles((prev) => {
        const next = prev.filter((p) => p !== path);
        if (activeFile === path) {
          setActiveFile(next[next.length - 1] || null);
        }
        return next;
      });
    },
    [activeFile]
  );

  const updateFileContent = useCallback((path: string, content: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.path === path ? { ...f, content } : f))
    );
  }, []);

  const saveFile = useCallback(
    async (path: string) => {
      const file = files.find((f) => f.path === path);
      if (!file) return;
      try {
        await fileApi.writeFile(projectId, path, file.content);
      } catch (error) {
        console.error("[useProjectFiles] Save failed:", error);
      }
    },
    [files, projectId]
  );

  const refreshFiles = useCallback(
    async (changedFiles?: string[]) => {
      await loadFiles();

      if (changedFiles && changedFiles.length > 0) {
        for (const path of changedFiles.slice(0, 20)) {
          try {
            const content = await fileApi.readFile(projectId, path);
            setFiles((prev) =>
              prev.map((f) => (f.path === path ? { ...f, content } : f))
            );
          } catch {
            // Ignore errors for individual files
          }
        }
      }
    },
    [loadFiles, projectId]
  );

  return {
    files,
    openFiles,
    activeFile,
    openFile,
    closeFile,
    updateFileContent,
    refreshFiles,
    saveFile,
  };
};

function getLanguageFromPath(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "dart":
      return "dart";
    case "yaml":
    case "yml":
      return "yaml";
    case "json":
      return "json";
    case "ts":
    case "tsx":
      return "typescript";
    case "js":
    case "jsx":
      return "javascript";
    case "html":
      return "html";
    case "css":
      return "css";
    case "md":
      return "markdown";
    case "xml":
      return "xml";
    case "gradle":
    case "kt":
      return "kotlin";
    case "swift":
      return "swift";
    default:
      return "plaintext";
  }
}