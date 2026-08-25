import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  Smartphone,
  Tablet,
  Monitor,
  RotateCcw,
  Maximize2,
  Minimize2,
  ExternalLink,
  Loader2,
  WifiOff,
  RefreshCw,
  Code,
} from "lucide-react";

type DeviceMode = "mobile" | "tablet" | "desktop";

interface FlutterPreviewProps {
  deviceMode: DeviceMode;
  setDeviceMode?: (mode: DeviceMode) => void;
  currentRoute: string;
  setCurrentRoute?: (route: string) => void;
  previewUrl: string | null;
  previewStatus: "idle" | "building" | "ready" | "error";
  onWidgetSelect?: (element: { widgetType: string; path: string; line: number; properties: Record<string, any> }) => void;
  onHotReload?: () => void;
  isReloading?: boolean;
}

const DEVICE_SIZES: Record<DeviceMode, { width: number; height: number; name: string }> = {
  mobile: { width: 375, height: 667, name: "iPhone 13" },
  tablet: { width: 768, height: 1024, name: "iPad" },
  desktop: { width: 1280, height: 800, name: "Desktop" },
};

export const FlutterPreview: React.FC<FlutterPreviewProps> = ({
  deviceMode,
  setDeviceMode,
  currentRoute,
  setCurrentRoute,
  previewUrl,
  previewStatus,
  onWidgetSelect,
  onHotReload,
  isReloading,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const device = DEVICE_SIZES[deviceMode];

  const handleIframeLoad = useCallback(() => {
    setIframeLoaded(true);
    setLastError(null);
  }, []);

  const handleIframeError = useCallback(() => {
    setLastError("Failed to load preview. The preview server may be down.");
  }, []);

  const handleMessage = useCallback(
    (event: MessageEvent) => {
      if (!event.data || typeof event.data !== "object") return;

      if (event.data.type === "widget-select" && onWidgetSelect) {
        onWidgetSelect({
          widgetType: event.data.widgetType,
          path: event.data.path,
          line: event.data.line,
          properties: event.data.properties || {},
        });
      }
    },
    [onWidgetSelect]
  );

  useEffect(() => {
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [handleMessage]);

  useEffect(() => {
    if (iframeRef.current && previewUrl) {
      const url = new URL(previewUrl);
      url.searchParams.set("route", currentRoute);
      iframeRef.current.src = url.toString();
    }
  }, [previewUrl, currentRoute]);

  const handleHotReload = useCallback(() => {
    if (iframeRef.current && previewUrl) {
      const url = new URL(previewUrl);
      url.searchParams.set("hotReload", Date.now().toString());
      iframeRef.current.src = url.toString();
    }
    onHotReload?.();
  }, [previewUrl, onHotReload]);

  const openInNewTab = useCallback(() => {
    if (previewUrl) window.open(previewUrl, "_blank");
  }, [previewUrl]);

  if (!previewUrl) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#011221",
          position: "relative",
        }}
      >
        <div
          style={{
            textAlign: "center",
            padding: "32px",
            maxWidth: "400px",
          }}
        >
          <div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "20px",
              background: "linear-gradient(135deg, rgba(66,140,212,0.2) 0%, rgba(234,68,146,0.2) 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 24px",
              border: "1px solid rgba(66,140,212,0.2)",
            }}
          >
            <Code size={36} color="#428CD4" />
          </div>
          <h2 style={{ fontSize: "22px", fontWeight: 700, color: "#ffffff", marginBottom: "10px" }}>
            No Preview Available
          </h2>
          <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.6" }}>
            The preview will appear here once you start building your app with the agent.
            <br />
            <span style={{ color: "#475569", fontSize: "13px" }}>
              Describe what you want in the chat to get started.
            </span>
          </p>
        </div>
      </div>
    );
  }

  const getDeviceStyles = () => {
    if (isFullscreen) {
      return { width: "100%", height: "100%", borderRadius: "0" };
    }

    return {
      width: `${device.width}px`,
      height: `${device.height}px`,
      borderRadius: deviceMode === "mobile" ? "32px" : deviceMode === "tablet" ? "16px" : "8px",
      boxShadow:
        deviceMode === "mobile"
          ? "0 24px 60px -12px rgba(0,0,0,0.9), 0 0 0 8px #000, 0 0 0 9px #1a1a1a"
          : deviceMode === "tablet"
          ? "0 20px 50px -10px rgba(0,0,0,0.8), 0 0 0 4px #000"
          : "0 16px 40px -8px rgba(0,0,0,0.6)",
    };
  };

  const getFrameBackground = () => {
    if (previewStatus === "building") return "#011221";
    if (previewStatus === "error") return "#1a0a0a";
    return "#ffffff";
  };

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        background: "#011221",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "44px",
          padding: "0 16px",
          background: "rgba(2, 13, 24, 0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(66, 140, 212, 0.12)",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background:
                  previewStatus === "ready"
                    ? "#22c55e"
                    : previewStatus === "building"
                    ? "#f59e0b"
                    : previewStatus === "error"
                    ? "#ef4444"
                    : "#64748b",
              }}
            />
            <span
              style={{
                fontSize: "12px",
                fontWeight: 500,
                color:
                  previewStatus === "ready"
                    ? "#22c55e"
                    : previewStatus === "building"
                    ? "#f59e0b"
                    : previewStatus === "error"
                    ? "#ef4444"
                    : "#94a3b8",
              }}
            >
              {previewStatus === "ready"
                ? "Live"
                : previewStatus === "building"
                ? "Building..."
                : previewStatus === "error"
                ? "Error"
                : "Idle"}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span
              style={{
                fontSize: "11px",
                color: "#64748b",
                fontFamily: "JetBrains Mono, monospace",
                background: "rgba(66, 140, 212, 0.1)",
                padding: "2px 8px",
                borderRadius: "4px",
              }}
            >
              {currentRoute}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* Device Selector */}
          <div style={{ display: "flex", gap: "2px", background: "rgba(8, 35, 58, 0.8)", borderRadius: "8px", padding: "2px", border: "1px solid rgba(66, 140, 212, 0.1)" }}>
            {Object.entries(DEVICE_SIZES).map(([mode, info]) => (
              <button
                key={mode}
                onClick={() => setDeviceMode?.(mode as DeviceMode)}
                disabled={isFullscreen}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 10px",
                  borderRadius: "6px",
                  background: deviceMode === mode ? "rgba(66, 140, 212, 0.2)" : "transparent",
                  border: "none",
                  color: deviceMode === mode ? "#428CD4" : "#64748b",
                  fontSize: "11px",
                  fontWeight: 500,
                  cursor: isFullscreen ? "not-allowed" : "pointer",
                  opacity: isFullscreen ? 0.5 : 1,
                  transition: "all 0.15s ease",
                }}
              >
                {mode === "mobile" && <Smartphone size={11} />}
                {mode === "tablet" && <Tablet size={11} />}
                {mode === "desktop" && <Monitor size={11} />}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: "4px" }}>
            <button
              onClick={handleHotReload}
              disabled={previewStatus === "building" || isReloading}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                background: "rgba(8, 35, 58, 0.8)",
                border: "1px solid rgba(66, 140, 212, 0.1)",
                color: "#94a3b8",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              className="hover:bg-blue-500/10 hover:border-blue-500/30 hover:text-blue-400"
              title="Hot Reload"
            >
              <RotateCcw size={14} />
            </button>

            <button
              onClick={openInNewTab}
              disabled={!previewUrl}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                background: "rgba(8, 35, 58, 0.8)",
                border: "1px solid rgba(66, 140, 212, 0.1)",
                color: "#94a3b8",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              className="hover:bg-blue-500/10 hover:border-blue-500/30 hover:text-blue-400"
              title="Open in new tab"
            >
              <ExternalLink size={14} />
            </button>

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                background: isFullscreen ? "rgba(66, 140, 212, 0.2)" : "rgba(8, 35, 58, 0.8)",
                border: `1px solid ${isFullscreen ? "rgba(66, 140, 212, 0.3)" : "rgba(66, 140, 212, 0.1)"}`,
                color: isFullscreen ? "#428CD4" : "#94a3b8",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              className="hover:bg-blue-500/10 hover:border-blue-500/30 hover:text-blue-400"
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
          </div>
        </div>
      </div>

      {/* Preview Frame */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: isFullscreen ? "stretch" : "center",
          justifyContent: isFullscreen ? "stretch" : "center",
          padding: isFullscreen ? 0 : "24px",
          background: isFullscreen ? "#011221" : "radial-gradient(ellipse at center, rgba(66,140,212,0.06) 0%, transparent 70%)",
          overflow: isFullscreen ? "hidden" : "auto",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <div
          style={{
            ...getDeviceStyles(),
            background: getFrameBackground(),
            overflow: "hidden",
            position: "relative",
          }}
        >
          <iframe
            ref={iframeRef}
            src={previewUrl}
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              background: "#ffffff",
              borderRadius: isFullscreen ? "0" : deviceMode === "mobile" ? "32px" : deviceMode === "tablet" ? "16px" : "8px",
            }}
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            title="Flutter Preview"
            sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-downloads"
          />

          {/* Loading Overlay */}
          {!iframeLoaded && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: previewStatus === "error" ? "#1a0a0a" : "#011221",
                borderRadius: isFullscreen ? "0" : deviceMode === "mobile" ? "32px" : deviceMode === "tablet" ? "16px" : "8px",
                zIndex: 10,
              }}
            >
              <div style={{ textAlign: "center", color: "#94a3b8" }}>
                <Loader2
                  size={32}
                  color={previewStatus === "building" ? "#f59e0b" : "#428CD4"}
                  className="animate-spin"
                  style={{ marginBottom: "16px" }}
                />
                <p style={{ fontSize: "14px", fontWeight: 500, color: "#e2e8f0" }}>
                  {previewStatus === "building" ? "Building preview..." : "Loading preview..."}
                </p>
                <p style={{ fontSize: "12px", color: "#64748b", marginTop: "8px" }}>
                  {previewStatus === "building"
                    ? "Compiling Flutter to Web..."
                    : "Initializing iframe..."}
                </p>
              </div>
            </div>
          )}

          {/* Error Overlay */}
          {previewStatus === "error" && lastError && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: "#1a0a0a",
                borderRadius: isFullscreen ? "0" : deviceMode === "mobile" ? "32px" : deviceMode === "tablet" ? "16px" : "8px",
                padding: "24px",
                zIndex: 20,
              }}
            >
              <WifiOff size={48} color="#ef4444" style={{ marginBottom: "16px" }} />
              <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#ef4444", marginBottom: "8px" }}>
                Preview Unavailable
              </h3>
              <p style={{ fontSize: "13px", color: "#fca5a5", textAlign: "center", maxWidth: "300px" }}>
                {lastError}
              </p>
              <button
                onClick={handleHotReload}
                style={{
                  marginTop: "16px",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  background: "linear-gradient(135deg, #ef4444 0%, #f97316 100%)",
                  border: "none",
                  color: "#ffffff",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Retry
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};