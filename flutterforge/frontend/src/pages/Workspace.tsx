import React, { useState, useCallback, useEffect, useRef } from "react";
import { useParams, useLocation } from "react-router-dom";
import { ViewMode, DeviceMode, PromptMode, ChatMessage } from "../types";
import { WorkspaceHeader } from "../components/workspace/WorkspaceHeader";
import { ChatPanel } from "../components/chat/ChatPanel";
import { FlutterPreview } from "../components/preview/FlutterPreview";
import { CodeEditor } from "../components/editor/CodeEditor";
import { FileTree } from "../components/editor/FileTree";
import { exportApi } from "../services/exportApi";
import { projectApi } from "../services/projectApi";
import { useGeneration } from "../hooks/useGeneration";
import { useProjectFiles } from "../hooks/useProjectFiles";
import { usePreview } from "../hooks/usePreview";

export const Workspace: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const projectId = id || "";

  const initialPrompt =
    (location.state as { initialPrompt?: string } | null)?.initialPrompt || null;

  // ── UI State ──────────────────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState<ViewMode>("preview");
  const [deviceMode, setDeviceMode] = useState<DeviceMode>("mobile");
  const [currentRoute] = useState("/");
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [projectName, setProjectName] = useState("FlutterForge App");
  const hasAutoStartedRef = useRef(false);

  // ── Files ─────────────────────────────────────────────────────────────────
  const {
    files,
    openFiles,
    activeFile,
    openFile,
    closeFile,
    updateFileContent,
    refreshFiles,
  } = useProjectFiles(projectId);

  // ── Preview ───────────────────────────────────────────────────────────────
  const {
    previewUrl,
    status: previewStatus,
    isReloading,
    startBuild,
    hotReload,
  } = usePreview(projectId);

  // ── Generation ────────────────────────────────────────────────────────────
  const { isLoading, statusText, sendPrompt } = useGeneration({
    projectId,
    onFilesChanged: (changedFiles) => {
      refreshFiles(changedFiles);
      if (changedFiles.length > 0) {
        openFile(changedFiles[0]);
      }
    },
    onComplete: (_summary, changedFiles) => {
      if (changedFiles.length > 0) {
        // Lovable behaviour: after the agent finishes, show the running app.
        setViewMode("preview");
        startBuild();
      }
    },
    onFailed: () => {
      setViewMode("code");
    },
  });

  // ── Load project name ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!projectId) return;
    projectApi
      .get(projectId)
      .then((p) => p?.name && setProjectName(p.name))
      .catch(() => setProjectName(fallbackName(projectId)));
  }, [projectId]);

  // ── Auto-start: run the initial prompt once on mount ──────────────────────
  useEffect(() => {
    if (!initialPrompt || hasAutoStartedRef.current || !projectId) return;
    hasAutoStartedRef.current = true;

    setMessages([
      {
        id: `system-${Date.now()}`,
        role: "system",
        content: "🚀 Starting your app build...",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    void sendPrompt(initialPrompt, "agent", setMessages);
  }, [initialPrompt, projectId, sendPrompt]);

  // ── Send message handler ──────────────────────────────────────────────────
  const handleSendMessage = useCallback(
    async (text: string, mode: PromptMode) => {
      await sendPrompt(text, mode, setMessages);
    },
    [sendPrompt]
  );

  // ── Export ────────────────────────────────────────────────────────────────
  const handleExport = useCallback(async () => {
    try {
      const blob = await exportApi.exportZip(projectId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${projectName.replace(/\s+/g, "-").toLowerCase()}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert(
        "Export requires the backend server. Start it with: cd backend && npm run dev"
      );
    }
  }, [projectId, projectName]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        width: "100vw",
        background: "#041B2D",
        overflow: "hidden",
      }}
    >
      <WorkspaceHeader
        projectName={projectName}
        branch="main"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        deviceMode={deviceMode}
        onDeviceModeChange={setDeviceMode}
        currentRoute={currentRoute}
        onRouteChange={() => undefined}
        routes={[]}
        isChatOpen={isChatOpen}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
        onHotReload={() => void hotReload()}
        onExport={handleExport}
        isReloading={isReloading}
      />

      <div
        style={{
          display: "flex",
          flex: 1,
          height: "calc(100vh - 52px)",
          overflow: "hidden",
        }}
      >
        {/* LEFT PANEL: Chat */}
        {isChatOpen && (
          <div
            style={{
              width: "360px",
              minWidth: "300px",
              maxWidth: "480px",
              height: "100%",
              flexShrink: 0,
            }}
          >
            <ChatPanel
              messages={messages}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              statusText={statusText}
              projectName={projectName}
            />
          </div>
        )}

        {/* CENTER: Preview or Code Editor */}
        <div style={{ flex: 1, display: "flex", height: "100%", overflow: "hidden" }}>
          {viewMode === "preview" ? (
            <FlutterPreview
              deviceMode={deviceMode}
              currentRoute={currentRoute}
              previewUrl={previewUrl}
              previewStatus={previewStatus}
              onHotReload={() => void hotReload()}
              isReloading={isReloading}
            />
          ) : (
            <div style={{ display: "flex", width: "100%", height: "100%", overflow: "hidden" }}>
              <FileTree
                files={files}
                selectedFile={activeFile}
                openFiles={openFiles}
                onSelectFile={openFile}
              />
              <div style={{ flex: 1, height: "100%", overflow: "hidden" }}>
                <CodeEditor
                  files={files}
                  openFiles={openFiles}
                  activeFile={activeFile}
                  onSelectFile={openFile}
                  onCloseFile={closeFile}
                  onChangeContent={updateFileContent}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function fallbackName(id: string): string {
  return (
    id
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .replace(/\s*\d+$/, "")
      .trim() || "FlutterForge App"
  );
}