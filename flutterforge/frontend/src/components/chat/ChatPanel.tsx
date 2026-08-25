import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from "react";
import {
  Send,
  Sparkles,
  Zap,
  Eye,
  Wrench,
  RotateCcw,
  X,
  ChevronDown,
  Loader2,
  Check,
  AlertCircle,
  MessageSquare,
  Download,
  Send as SendIcon,
} from "lucide-react";
import { ChatMessage, PromptMode, AgentStep } from "../../types";
import { ChatMessageItem } from "./ChatMessageItem";

const PROMPT_MODES: { value: PromptMode; label: string; icon: React.ReactNode; description: string }[] = [
  { value: "agent", label: "Agent", icon: <Zap size={14} />, description: "Autonomous full-stack development" },
  { value: "build", label: "Build", icon: <Sparkles size={14} />, description: "Generate new features and screens" },
  { value: "chat", label: "Chat", icon: <Eye size={14} />, description: "Collaborative pair programming" },
  { value: "visual", label: "Visual", icon: <Wrench size={14} />, description: "Click-to-edit UI modifications" },
  { value: "repair", label: "Repair", icon: <RotateCcw size={14} />, description: "Fix errors and bugs" },
];

interface ChatPanelRef {
  focus: () => void;
  clear: () => void;
}

export const ChatPanel = forwardRef<ChatPanelRef, ChatPanelProps>(
  ({ messages, onSendMessage, isLoading, statusText, projectName }, ref) => {
    const [input, setInput] = useState("");
    const [selectedMode, setSelectedMode] = useState<PromptMode>("agent");
    const [showModeSelector, setShowModeSelector] = useState(false);
    const [isComposing, setIsComposing] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useImperativeHandle(ref, () => ({
      focus: () => textareaRef.current?.focus(),
      clear: () => setInput(""),
    }));

    const scrollToBottom = () => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
      scrollToBottom();
    }, [messages, isLoading]);

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!input.trim() || isLoading) return;
      onSendMessage(input.trim(), selectedMode);
      setInput("");
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey && !isComposing) {
        e.preventDefault();
        handleSubmit(e);
      }
    };

    const handleCompositionStart = () => setIsComposing(true);
    const handleCompositionEnd = (e: React.CompositionEvent) => {
      setIsComposing(false);
      if (e.data) {
        setInput((prev) => prev + e.data);
      }
    };

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          background: "#020d18",
          borderRight: "1px solid rgba(66, 140, 212, 0.12)",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "16px 16px 12px",
            borderBottom: "1px solid rgba(66, 140, 212, 0.12)",
            background: "rgba(2, 13, 24, 0.8)",
            backdropFilter: "blur(12px)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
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
            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                style={{
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#ffffff",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {projectName}
              </p>
              <p style={{ fontSize: "11px", color: "#64748b" }}>Flutter AI Agent</p>
            </div>
          </div>

          {/* Mode Selector */}
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              type="button"
              onClick={() => setShowModeSelector(!showModeSelector)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 10px",
                borderRadius: "10px",
                background: "rgba(66, 140, 212, 0.1)",
                border: "1px solid rgba(66, 140, 212, 0.2)",
                color: "#428CD4",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              className="hover:bg-blue-500/20 hover:border-blue-500/40"
            >
              {PROMPT_MODES.find((m) => m.value === selectedMode)?.icon}
              <span>{PROMPT_MODES.find((m) => m.value === selectedMode)?.label}</span>
              <ChevronDown size={12} />
            </button>

            {showModeSelector && (
              <div
                style={{
                  position: "absolute",
                  bottom: "100%",
                  left: 0,
                  right: 0,
                  marginBottom: "8px",
                  background: "#041B2D",
                  border: "1px solid rgba(66, 140, 212, 0.2)",
                  borderRadius: "12px",
                  padding: "6px",
                  boxShadow: "0 -8px 32px rgba(0,0,0,0.5)",
                  zIndex: 10,
                }}
              >
                {PROMPT_MODES.map((mode) => (
                  <button
                    key={mode.value}
                    onClick={() => {
                      setSelectedMode(mode.value);
                      setShowModeSelector(false);
                    }}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: selectedMode === mode.value ? "rgba(66, 140, 212, 0.15)" : "transparent",
                      border: "none",
                      color: selectedMode === mode.value ? "#FF9CDA" : "#94a3b8",
                      fontSize: "13px",
                      fontWeight: selectedMode === mode.value ? 600 : 500,
                      textAlign: "left",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                    className="hover:bg-blue-500/10"
                  >
                    {mode.icon}
                    <div style={{ flex: 1, textAlign: "left" }}>
                      <div style={{ fontWeight: 600 }}>{mode.label}</div>
                      <div style={{ fontSize: "11px", color: "#64748b" }}>{mode.description}</div>
                    </div>
                    {selectedMode === mode.value && <Check size={14} color="#428CD4" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "14px",
          }}
        >
          {messages.length === 0 && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: "#475569",
                textAlign: "center",
                padding: "32px 16px",
              }}
            >
              <Zap size={48} color="rgba(66, 140, 212, 0.4)" style={{ marginBottom: "16px" }} />
              <p style={{ fontSize: "15px", fontWeight: 500, color: "#94a3b8", marginBottom: "6px" }}>
                Ready to build
              </p>
              <p style={{ fontSize: "13px", color: "#64748b", maxWidth: "220px" }}>
                Describe what you want to build, select a mode, and let the agent do the rest.
              </p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <ChatMessageItem key={msg.id} message={msg} index={idx} />
          ))}

          {isLoading && (
            <ChatMessageItem
              message={{
                id: "loading",
                role: "assistant",
                content: statusText || "Thinking...",
                timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                status: "thinking",
              }}
              index={messages.length}
            />
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSubmit} style={{ padding: "12px 16px", borderTop: "1px solid rgba(66, 140, 212, 0.12)" }}>
          <div style={{ display: "flex", gap: "8px", alignItems: "flex-end" }}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onCompositionStart={handleCompositionStart}
              onCompositionEnd={handleCompositionEnd}
              placeholder="Describe what to build, fix, or change..."
              disabled={isLoading}
              rows={1}
              style={{
                flex: 1,
                minHeight: "42px",
                maxHeight: "140px",
                padding: "10px 14px",
                borderRadius: "12px",
                background: "rgba(8, 35, 58, 0.8)",
                border: `1px solid ${isLoading ? "rgba(234, 68, 146, 0.3)" : "rgba(66, 140, 212, 0.18)"}`,
                color: "#ffffff",
                fontSize: "13px",
                lineHeight: "1.5",
                resize: "none",
                fontFamily: "inherit",
                transition: "border-color 0.15s ease",
              }}
            />

            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "42px",
                height: "42px",
                borderRadius: "12px",
                background: input.trim() && !isLoading
                  ? "linear-gradient(135deg, #004E9A 0%, #EA4492 100%)"
                  : "rgba(255,255,255,0.08)",
                border: "none",
                cursor: input.trim() && !isLoading ? "pointer" : "not-allowed",
                color: input.trim() && !isLoading ? "#ffffff" : "#475569",
                transition: "all 0.15s ease",
              }}
              className="hover:scale-[1.02] active:scale-[0.98]"
            >
              {isLoading ? (
                <Loader2 size={18} color="#ffffff" />
              ) : (
                <Send size={18} />
              )}
            </button>
          </div>

          {/* Status */}
          {statusText && (
            <p
              style={{
                marginTop: "8px",
                fontSize: "11px",
                color: "#64748b",
                textAlign: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
            >
              <Loader2 size={10} color="#428CD4" className="animate-spin" />
              <span>{statusText}</span>
            </p>
          )}
        </form>

        {/* Mode selector dropdown */}
        {showModeSelector && (
          <div
            onClick={() => setShowModeSelector(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 5,
            }}
          />
        )}
      </div>
    );
  }
);

ChatPanel.displayName = "ChatPanel";

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, mode: PromptMode) => void;
  isLoading: boolean;
  statusText: string;
  projectName: string;
}