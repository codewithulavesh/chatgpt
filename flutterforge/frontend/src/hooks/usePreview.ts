import { useState, useCallback, useEffect, useRef } from "react";
import { previewApi } from "../services/previewApi";

type PreviewStatus = "idle" | "building" | "ready" | "error";

interface UsePreviewReturn {
  previewUrl: string | null;
  status: PreviewStatus;
  error: string | null;
  isReloading: boolean;
  /** Fire-and-forget: start building and poll until ready */
  startBuild: () => void;
  hotReload: () => Promise<void>;
  rebuild: () => Promise<void>;
}

const POLL_INTERVAL_MS = 3000;
const MAX_POLLS = 200; // ~10 minutes

export const usePreview = (projectId: string): UsePreviewReturn => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<PreviewStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [isReloading, setIsReloading] = useState(false);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollCountRef = useRef(0);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  useEffect(() => stopPolling, [stopPolling]);

  const beginPolling = useCallback(() => {
    stopPolling();
    pollCountRef.current = 0;

    pollTimerRef.current = setInterval(async () => {
      pollCountRef.current += 1;
      if (pollCountRef.current > MAX_POLLS) {
        stopPolling();
        setStatus("error");
        setError("Preview build timed out");
        return;
      }

      try {
        const info = await previewApi.getStatus(projectId);
        if (info.status === "ready" && info.url) {
          setPreviewUrl(info.url);
          setStatus("ready");
          setError(null);
          stopPolling();
        } else if (info.status === "error") {
          setStatus("error");
          setError(info.error || "Preview build failed");
          stopPolling();
        }
        // still building — keep polling
      } catch {
        // Backend hiccup; keep polling
      }
    }, POLL_INTERVAL_MS);
  }, [projectId, stopPolling]);

  const startBuild = useCallback(() => {
    if (!projectId) return;
    setStatus("building");
    setError(null);

    previewApi
      .start(projectId)
      .then(() => beginPolling())
      .catch((err) => {
        console.error("[usePreview] Failed to start build:", err);
        setStatus("error");
        setError("Failed to start preview build. Is the backend running?");
      });
  }, [projectId, beginPolling]);

  const rebuild = useCallback(async () => {
    if (!projectId) return;
    setStatus("building");
    try {
      const info = await previewApi.build(projectId);
      if (info.status === "ready" && info.url) {
        setPreviewUrl(info.url);
        setStatus("ready");
        setError(null);
      } else {
        setStatus("error");
        setError(info.error || "Build failed");
      }
    } catch (err) {
      console.error("[usePreview] Rebuild failed:", err);
      setStatus("error");
      setError("Rebuild failed");
    }
  }, [projectId]);

  const hotReload = useCallback(async () => {
    if (!projectId) return;
    setIsReloading(true);
    try {
      const info = await previewApi.hotReload(projectId);
      if (info.status === "ready" && info.url) {
        // Bust iframe cache by appending a timestamp
        const url = new URL(info.url);
        url.searchParams.set("t", Date.now().toString());
        setPreviewUrl(url.toString());
        setStatus("ready");
      }
    } catch (err) {
      console.error("[usePreview] Hot reload failed:", err);
    } finally {
      setIsReloading(false);
    }
  }, [projectId]);

  return {
    previewUrl,
    status,
    error,
    isReloading,
    startBuild,
    hotReload,
    rebuild,
  };
};