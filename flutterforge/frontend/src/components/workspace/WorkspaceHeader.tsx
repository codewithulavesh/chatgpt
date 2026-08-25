import React from "react";
import { ViewMode, DeviceMode } from "../../types";
import {
  Zap,
  Sparkles,
  Eye,
  Wrench,
  RotateCcw,
  GitBranch,
  Smartphone,
  Tablet,
  Monitor,
  Maximize2,
  Minimize2,
  RotateCcw as ReloadIcon,
  Download,
  ChevronDown,
  MessageSquare,
  X,
  Layout,
  Code2,
  Code as CodeIcon,
  Check,
} from "lucide-react";

interface WorkspaceHeaderProps {
  projectName: string;
  branch: string;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  deviceMode: DeviceMode;
  onDeviceModeChange: (mode: DeviceMode) => void;
  currentRoute: string;
  onRouteChange: (route: string) => void;
  routes: string[];
  isChatOpen: boolean;
  onToggleChat: () => void;
  onHotReload: () => void;
  onExport: () => void;
  isReloading: boolean;
}

const VIEW_MODES: { value: ViewMode; label: string; icon: React.ReactNode; shortcut: string }[] = [
  { value: "preview", label: "Preview", icon: <Smartphone size={14} />, shortcut: "1" },
  { value: "code", label: "Code", icon: <Code2 size={14} />, shortcut: "2" },
  { value: "files", label: "Files", icon: <Layout size={14} />, shortcut: "3" },
];

const DEVICE_MODES: { value: DeviceMode; label: string; icon: React.ReactNode }[] = [
  { value: "mobile", label: "Mobile", icon: <Smartphone size={14} /> },
  { value: "tablet", label: "Tablet", icon: <Tablet size={14} /> },
  { value: "desktop", label: "Desktop", icon: <Monitor size={14} /> },
];

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  projectName,
  branch,
  viewMode,
  onViewModeChange,
  deviceMode,
  onDeviceModeChange,
  currentRoute,
  onRouteChange,
  routes,
  isChatOpen,
  onToggleChat,
  onHotReload,
  onExport,
  isReloading,
}) => {
  const [showBranchMenu, setShowBranchMenu] = React.useState(false);
  const [showRouteMenu, setShowRouteMenu] = React.useState(false);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: "52px",
        padding: "0 16px",
        background: "rgba(2, 13, 24, 0.9)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(66, 140, 212, 0.12)",
        zIndex: 20,
      }}
    >
      {/* Left: Project & View Modes */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {/* Project Name */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #EA4492 0%, #428CD4 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 12px rgba(234, 68, 146, 0.35)",
            }}
          >
            <Zap size={15} color="#ffffff" />
          </div>
          <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <span
              style={{
                fontSize: "14px",
                fontWeight: 700,
                color: "#ffffff",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "200px",
              }}
            >
              {projectName}
            </span>
            <span style={{ fontSize: "11px", color: "#64748b" }}>Flutter AI Agent</span>
          </div>
        </div>

        <div style={{ width: "1px", height: "24px", background: "rgba(66, 140, 212, 0.15)" }} />

        {/* View Modes */}
        <div style={{ display: "flex", gap: "4px" }}>
          {VIEW_MODES.map((mode) => (
            <button
              key={mode.value}
              onClick={() => onViewModeChange(mode.value)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 10px",
                borderRadius: "8px",
                background: viewMode === mode.value ? "rgba(66, 140, 212, 0.15)" : "transparent",
                border: `1px solid ${viewMode === mode.value ? "rgba(66, 140, 212, 0.3)" : "rgba(66, 140, 212, 0.1)"}`,
                color: viewMode === mode.value ? "#428CD4" : "#64748b",
                fontSize: "12px",
                fontWeight: viewMode === mode.value ? 600 : 500,
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              className="hover:bg-blue-500/10 hover:border-blue-500/30 hover:text-blue-400"
            >
              {mode.icon}
              <span>{mode.label}</span>
              <span
                style={{
                  fontSize: "9px",
                  padding: "1px 4px",
                  borderRadius: "3px",
                  background: "rgba(66, 140, 212, 0.15)",
                  color: "#428CD4",
                  fontWeight: 600,
                }}
              >
                {mode.shortcut}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Center: Route Selector & Branch */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {/* Route Selector */}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setShowRouteMenu(!showRouteMenu)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 12px",
              borderRadius: "8px",
              background: "rgba(8, 35, 58, 0.8)",
              border: "1px solid rgba(66, 140, 212, 0.15)",
              color: "#e2e8f0",
              fontSize: "12px",
              fontWeight: 500,
              fontFamily: "JetBrains Mono, monospace",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            className="hover:border-blue-500/30 hover:bg-blue-500/05"
          >
            <CodeIcon size={13} color="#428CD4" />
            <span>{currentRoute}</span>
            <ChevronDown size={12} color="#64748b" />
          </button>

          {showRouteMenu && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                marginTop: "8px",
                minWidth: "200px",
                background: "#041B2D",
                border: "1px solid rgba(66, 140, 212, 0.2)",
                borderRadius: "12px",
                padding: "6px",
                boxShadow: "0 -8px 32px rgba(0,0,0,0.5)",
                zIndex: 50,
              }}
            >
              {routes.map((route) => (
                <button
                  key={route}
                  onClick={() => {
                    onRouteChange(route);
                    setShowRouteMenu(false);
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    background: currentRoute === route ? "rgba(66, 140, 212, 0.15)" : "transparent",
                    border: "none",
                    color: currentRoute === route ? "#FF9CDA" : "#94a3b8",
                    fontSize: "13px",
                    fontFamily: "JetBrains Mono, monospace",
                    fontWeight: currentRoute === route ? 600 : 500,
                    textAlign: "left",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                  className="hover:bg-blue-500/10"
                >
                  {currentRoute === route && <Check size={14} color="#428CD4" />}
                  <span>{route}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Branch */}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setShowBranchMenu(!showBranchMenu)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 10px",
              borderRadius: "8px",
              background: "rgba(8, 35, 58, 0.8)",
              border: "1px solid rgba(66, 140, 212, 0.1)",
              color: "#64748b",
              fontSize: "11px",
              fontWeight: 500,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            className="hover:border-blue-500/30 hover:bg-blue-500/05"
          >
            <GitBranch size={12} />
            <span>{branch}</span>
            <ChevronDown size={12} />
          </button>

          {showBranchMenu && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                right: 0,
                marginTop: "8px",
                minWidth: "160px",
                background: "#041B2D",
                border: "1px solid rgba(66, 140, 212, 0.2)",
                borderRadius: "12px",
                padding: "6px",
                boxShadow: "0 -8px 32px rgba(0,0,0,0.5)",
                zIndex: 50,
              }}
            >
              <button
                onClick={() => setShowBranchMenu(false)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  background: branch === "main" ? "rgba(66, 140, 212, 0.15)" : "transparent",
                  border: "none",
                  color: branch === "main" ? "#FF9CDA" : "#94a3b8",
                  fontSize: "13px",
                  fontWeight: branch === "main" ? 600 : 500,
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                className="hover:bg-blue-500/10"
              >
                {branch === "main" && <Check size={14} color="#428CD4" />}
                <span>main</span>
              </button>
              <button
                onClick={() => setShowBranchMenu(false)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  background: "transparent",
                  border: "1px dashed rgba(66, 140, 212, 0.3)",
                  color: "#428CD4",
                  fontSize: "13px",
                  fontWeight: 500,
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                className="hover:bg-blue-500/10"
              >
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontSize: "14px" }}>+</span>
                  <span>New Branch</span>
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right: Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {/* Device Selector */}
        <div style={{ display: "flex", gap: "2px", background: "rgba(8, 35, 58, 0.8)", borderRadius: "8px", padding: "2px", border: "1px solid rgba(66, 140, 212, 0.1)" }}>
          {Object.entries({
            mobile: { icon: <Smartphone size={11} /> },
            tablet: { icon: <Tablet size={11} /> },
            desktop: { icon: <Monitor size={11} /> },
          }).map(([mode, { icon }]) => (
            <button
              key={mode}
              onClick={() => onDeviceModeChange(mode as "mobile" | "tablet" | "desktop")}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "30px",
                height: "30px",
                borderRadius: "6px",
                background: deviceMode === mode ? "rgba(66, 140, 212, 0.2)" : "transparent",
                border: "none",
                color: deviceMode === mode ? "#428CD4" : "#64748b",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              className="hover:bg-blue-500/10 hover:text-blue-400"
            >
              {icon}
            </button>
          ))}
        </div>

        {/* Chat Toggle */}
        <button
          onClick={onToggleChat}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "8px",
            background: isChatOpen ? "rgba(66, 140, 212, 0.15)" : "rgba(8, 35, 58, 0.8)",
            border: `1px solid ${isChatOpen ? "rgba(66, 140, 212, 0.3)" : "rgba(66, 140, 212, 0.1)"}`,
            color: isChatOpen ? "#428CD4" : "#94a3b8",
            fontSize: "12px",
            fontWeight: 500,
            cursor: "pointer",
            transition: "all 0.15s ease",
          }}
          className="hover:border-blue-500/30 hover:bg-blue-500/05"
        >
          <MessageSquare size={14} />
          <span>Chat</span>
        </button>

        {/* Hot Reload */}
        <button
          onClick={onHotReload}
          disabled={isReloading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "8px",
            background: "rgba(8, 35, 58, 0.8)",
            border: "1px solid rgba(66, 140, 212, 0.1)",
            color: "#94a3b8",
            fontSize: "12px",
            fontWeight: 500,
            cursor: "pointer",
            transition: "all 0.15s ease",
            opacity: isReloading ? 0.6 : 1,
          }}
          className="hover:border-blue-500/30 hover:bg-blue-500/05 hover:text-blue-400"
        >
          <ReloadIcon size={13} />
          <span>Hot Reload</span>
        </button>

        {/* Export */}
        <button
          onClick={onExport}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "8px",
            background: "rgba(8, 35, 58, 0.8)",
            border: "1px solid rgba(66, 140, 212, 0.1)",
            color: "#94a3b8",
            fontSize: "12px",
            fontWeight: 500,
            cursor: "pointer",
            transition: "all 0.15s ease",
          }}
          className="hover:border-green-500/30 hover:bg-green-500/10 hover:text-green-400"
        >
          <Download size={13} />
          <span>Export</span>
        </button>
      </div>
    </div>
  );
};

WorkspaceHeader.displayName = "WorkspaceHeader";