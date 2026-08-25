import React, { useState, useRef, useEffect } from "react";
import { Plus, ChevronDown, Mic, ArrowUp, Sparkles, Code, Wrench, Eye } from "lucide-react";
import { PromptMode } from "../../types";

interface PromptInputProps {
  onSend: (text: string, mode: PromptMode) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export const PromptInput: React.FC<PromptInputProps> = ({
  onSend,
  isLoading = false,
  disabled = false,
}) => {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<PromptMode>("build");
  const [showModeDropdown, setShowModeDropdown] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!text.trim() || isLoading || disabled) return;
    onSend(text.trim(), mode);
    setText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const modeIcons = {
    build: <Sparkles size={13} color="#EA4492" />,
    agent: <Sparkles size={13} color="#428CD4" />,
    chat: <Code size={13} color="#FF9CDA" />,
    visual: <Eye size={13} color="#38BDF8" />,
    repair: <Wrench size={13} color="#F59E0B" />,
  };

  const modeLabels = {
    build: "Build",
    agent: "Agent",
    chat: "Chat",
    visual: "Visual Edit",
    repair: "Repair",
  };

  return (
    <div className="floating-prompt-box" style={{ padding: "8px 12px", position: "relative" }}>
      {/* Textarea */}
      <textarea
        ref={textareaRef}
        rows={1}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask Lovable..."
        disabled={disabled || isLoading}
        style={{
          width: "100%",
          background: "transparent",
          border: "none",
          outline: "none",
          color: "#ffffff",
          fontSize: "14px",
          resize: "none",
          padding: "4px 2px 8px 2px",
          fontFamily: "inherit",
          maxHeight: "120px",
          lineHeight: "1.4",
        }}
      />

      {/* Action Bar inside prompt box */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: "4px",
          borderTop: "1px solid rgba(66, 140, 212, 0.12)",
        }}
      >
        {/* Plus Attachment Button */}
        <button
          type="button"
          title="Add files or screenshots"
          style={{
            width: "28px",
            height: "28px",
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.08)",
            border: "none",
            color: "#94a3b8",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.15s ease",
          }}
          className="hover:bg-white/20 hover:text-white"
        >
          <Plus size={16} />
        </button>

        {/* Right Controls: Mode selector, Mic, Send */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* Mode Dropdown Selector */}
          <div style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => setShowModeDropdown(!showModeDropdown)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "5px",
                padding: "4px 10px",
                borderRadius: "14px",
                background: "rgba(66, 140, 212, 0.15)",
                border: "1px solid rgba(66, 140, 212, 0.3)",
                color: "#e2e8f0",
                fontSize: "12px",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              {modeIcons[mode]}
              <span>{modeLabels[mode]}</span>
              <ChevronDown size={12} color="#94a3b8" />
            </button>

            {showModeDropdown && (
              <div
                className="glass-dropdown"
                style={{
                  position: "absolute",
                  bottom: "100%",
                  right: 0,
                  marginBottom: "8px",
                  width: "140px",
                  borderRadius: "10px",
                  padding: "4px",
                  zIndex: 60,
                }}
              >
                {(Object.keys(modeLabels) as PromptMode[]).map((m) => (
                  <div
                    key={m}
                    onClick={() => {
                      setMode(m);
                      setShowModeDropdown(false);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "6px 8px",
                      fontSize: "12px",
                      borderRadius: "6px",
                      color: mode === m ? "#EA4492" : "#cbd5e1",
                      background: mode === m ? "rgba(234, 68, 146, 0.15)" : "transparent",
                      cursor: "pointer",
                    }}
                    className="hover:bg-white/10"
                  >
                    {modeIcons[m]}
                    <span>{modeLabels[m]}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Voice Input Button */}
          <button
            type="button"
            title="Voice input"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              background: "transparent",
              border: "none",
              color: "#94a3b8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
            className="hover:text-white"
          >
            <Mic size={15} />
          </button>

          {/* Send Button */}
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={!text.trim() || isLoading || disabled}
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "50%",
              background:
                text.trim() && !isLoading
                  ? "linear-gradient(135deg, #428CD4 0%, #EA4492 100%)"
                  : "rgba(255, 255, 255, 0.1)",
              border: "none",
              color: text.trim() && !isLoading ? "#ffffff" : "#64748b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: text.trim() && !isLoading ? "pointer" : "not-allowed",
              boxShadow:
                text.trim() && !isLoading ? "0 0 12px rgba(234, 68, 146, 0.45)" : "none",
              transition: "all 0.2s ease",
            }}
          >
            <ArrowUp size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
