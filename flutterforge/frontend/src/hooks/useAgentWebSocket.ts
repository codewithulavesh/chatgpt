import { useEffect, useRef, useCallback } from "react";
import { generationApi } from "../services/generationApi";
import { ChatMessage, AgentStep } from "../types";

interface UseAgentWebSocketOptions {
  projectId: string;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onStep?: (step: AgentStep) => void;
  onComplete?: (summary: string, changedFiles: string[]) => void;
  onError?: (error: string) => void;
  onPreviewReady?: (url: string) => void;
}

export const useAgentWebSocket = ({
  projectId,
  setMessages,
  onStep,
  onComplete,
  onError,
  onPreviewReady,
}: UseAgentWebSocketOptions) => {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isConnectingRef = useRef(false);

  const connect = useCallback(() => {
    if (!projectId || isConnectingRef.current) return;

    // Don't create multiple connections
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    isConnectingRef.current = true;

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/api/v1/generation/ws/${projectId}`;

      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log("[AgentWS] Connected");
        isConnectingRef.current = false;
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case "generation.started":
              setMessages((prev) => [
                ...prev,
                {
                  id: `sys-${Date.now()}`,
                  role: "system",
                  content: "🚀 Agent started planning...",
                  timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                },
              ]);
              break;

            case "generation.progress":
              if (data.step && onStep) {
                onStep({
                  id: data.step.id,
                  action: data.step.action,
                  description: data.step.description,
                  status: data.step.status,
                  path: data.step.path,
                  output: data.step.output,
                });
              }
              break;

            case "generation.completed":
              if (onComplete) {
                onComplete(data.summary || "Completed", data.changedFiles || []);
              }
              if (data.previewUrl && onPreviewReady) {
                onPreviewReady(data.previewUrl);
              }
              break;

            case "generation.failed":
              if (onError) {
                onError(data.error || "Generation failed");
              }
              break;

            case "preview.ready":
              if (onPreviewReady) {
                onPreviewReady(data.url);
              }
              break;

            case "error":
              if (onError) {
                onError(data.message || "Unknown error");
              }
              break;
          }
        } catch (error) {
          console.error("[AgentWS] Message parse error:", error);
        }
      };

      wsRef.current.onclose = () => {
        console.log("[AgentWS] Disconnected");
        isConnectingRef.current = false;

        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 3000);
      };

      wsRef.current.onerror = (error) => {
        console.error("[AgentWS] Error:", error);
        isConnectingRef.current = false;
      };
    } catch (error) {
      console.error("[AgentWS] Connection error:", error);
      isConnectingRef.current = false;

      // Retry after 5 seconds
      reconnectTimeoutRef.current = setTimeout(() => {
        connect();
      }, 5000);
    }
  }, [projectId, setMessages, onStep, onComplete, onError, onPreviewReady]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  // Return methods to interact with the WebSocket
  return {
    send: useCallback((message: any) => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify(message));
      }
    }, []),
    disconnect: useCallback(() => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    }, []),
  };
};