import { useState, useCallback, useRef } from "react";
import { generationApi } from "../services/generationApi";
import { ChatMessage, PromptMode } from "../types";

interface UseGenerationOptions {
  projectId: string;
  onFilesChanged?: (files: string[]) => void;
  onComplete?: (summary: string, changedFiles: string[]) => void;
  onFailed?: (errors: string[]) => void;
}

interface UseGenerationReturn {
  isLoading: boolean;
  statusText: string;
  sendPrompt: (
    text: string,
    mode: PromptMode,
    setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>
  ) => Promise<void>;
}

export const useGeneration = ({
  projectId,
  onFilesChanged,
  onComplete,
  onFailed,
}: UseGenerationOptions): UseGenerationReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [statusText, setStatusText] = useState("");
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollCountRef = useRef(0);

  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  const pollGeneration = useCallback(
    async (
      generationId: string,
      setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>
    ) => {
      stopPolling();
      pollCountRef.current = 0;

      const poll = async () => {
        pollCountRef.current += 1;
        if (pollCountRef.current > 300) {
          stopPolling();
          setIsLoading(false);
          setStatusText("Timed out");
          return;
        }

        try {
          const result = await generationApi.getStatus(generationId);

          if (result.status === "running" || result.status === "created") {
            // Surface progress from the result payload while running
            if (result.result?.changedFiles?.length) {
              setStatusText(
                `Writing files (${result.result.changedFiles.length})...`
              );
            } else {
              setStatusText("Agent is planning and generating files...");
            }
            return;
          }

          stopPolling();

          if (result.status === "completed") {
            setIsLoading(false);
            setStatusText("Completed!");

            const changed = result.result?.changedFiles || [];
            onFilesChanged?.(changed);

            setMessages((prev) => [
              ...prev,
              {
                id: `complete-${Date.now()}`,
                role: "assistant",
                content: `✅ ${
                  result.result?.summary ||
                  `Generation completed — ${changed.length} file(s) changed`
                }`,
                timestamp: new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                filesChanged: changed,
                status: "ready",
              },
            ]);

            onComplete?.(
              result.result?.summary || "Completed",
              changed
            );
            return;
          }

          if (result.status === "failed") {
            setIsLoading(false);
            setStatusText("Failed");

            const errors = result.result?.errors?.length
              ? result.result.errors
              : [result.error || "Unknown error"];

            setMessages((prev) => [
              ...prev,
              {
                id: `error-${Date.now()}`,
                role: "assistant",
                content: `❌ Generation failed:\n${errors
                  .slice(0, 3)
                  .map((e) => `• ${e.slice(0, 200)}`)
                  .join("\n")}`,
                timestamp: new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                status: "error",
              },
            ]);

            onFailed?.(errors);
            return;
          }

          if (result.status === "cancelled") {
            stopPolling();
            setIsLoading(false);
            setStatusText("Cancelled");
          }
        } catch (error) {
          console.error("[useGeneration] Polling error:", error);
        }
      };

      pollingIntervalRef.current = setInterval(poll, 2500);
      poll();
    },
    []
  );

  const sendPrompt = useCallback(
    async (
      text: string,
      mode: PromptMode,
      setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>
    ) => {
      setIsLoading(true);
      setStatusText("Sending to agent...");

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: text,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        mode,
        status: "thinking",
      };
      setMessages((prev) => [...prev, userMessage]);

      try {
        const generation = await generationApi.trigger({
          projectId,
          prompt: text,
          userId: "dev-user",
          mode,
        });

        setStatusText("Agent started...");
        await pollGeneration(generation.id, setMessages);
      } catch (error) {
        setIsLoading(false);
        setStatusText("");

        setMessages((prev) => [
          ...prev,
          {
            id: `error-${Date.now()}`,
            role: "assistant",
            content: `❌ Failed to start generation: ${
              error instanceof Error ? error.message : "Unknown error"
            }`,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            status: "error",
          },
        ]);
        onFailed?.([
          error instanceof Error ? error.message : "Failed to start",
        ]);
      }
    },
    []
  );

  return { isLoading, statusText, sendPrompt };
};