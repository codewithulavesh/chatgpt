import React, { useState } from "react";
import {
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  MoreHorizontal,
  FileCode,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { ChatMessage as ChatMessageType } from "../../types";

interface ChatMessageProps {
  message: ChatMessageType;
  onRevert?: () => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, onRevert }) => {
  const [liked, setLiked] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isAssistant = message.role === "assistant";

  const renderFormattedContent = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={idx} style={{ height: "8px" }} />;

      if (/^[•\-\*]\s/.test(trimmed)) {
        const bulletText = trimmed.replace(/^[•\-\*]\s*/, "");
        return (
          <div
            key={idx}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "8px",
              marginBottom: "6px",
              fontSize: "13.5px",
              lineHeight: "1.55",
              color: "#e2e8f0",
            }}
          >
            <span style={{ color: "#428CD4", marginTop: "1px", flexShrink: 0 }}>•</span>
            <div style={{ flex: 1 }}>{parseInlineMarkup(bulletText)}</div>
          </div>
        );
      }

      if (/^#{1,3}\s/.test(trimmed)) {
        const headingText = trimmed.replace(/^#{1,3}\s/, "");
        return (
          <p
            key={idx}
            style={{
              fontWeight: 700,
              fontSize: "14px",
              color: "#ffffff",
              marginBottom: "10px",
              marginTop: idx > 0 ? "6px" : 0,
            }}
          >
            {parseInlineMarkup(headingText)}
          </p>
        );
      }

      return (
        <p
          key={idx}
          style={{
            marginBottom: "8px",
            fontSize: "13.5px",
            lineHeight: "1.55",
            color: "#e2e8f0",
          }}
        >
          {parseInlineMarkup(line)}
        </p>
      );
    });
  };

  const parseInlineMarkup = (text: string): React.ReactNode => {
    const parts = text.split(/(`[^`]+`|\*\*[^\*]+\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return (
          <code
            key={index}
            style={{
              background: "rgba(66, 140, 212, 0.18)",
              color: "#FF9CDA",
              padding: "1px 6px",
              borderRadius: "4px",
              fontSize: "12px",
              fontFamily: "JetBrains Mono, monospace",
              border: "1px solid rgba(66, 140, 212, 0.2)",
            }}
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return (
          <strong key={index} style={{ fontWeight: 700, color: "#ffffff" }}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div
      style={{
        marginBottom: "18px",
        display: "flex",
        flexDirection: "column",
        alignItems: isAssistant ? "flex-start" : "flex-end",
      }}
    >
      {!isAssistant ? (
        <div
          style={{
            maxWidth: "88%",
            background: "linear-gradient(135deg, #004E9A 0%, #428CD4 100%)",
            color: "#ffffff",
            padding: "10px 14px",
            borderRadius: "16px 16px 4px 16px",
            fontSize: "13.5px",
            lineHeight: "1.45",
            boxShadow: "0 4px 14px rgba(0, 78, 154, 0.3)",
          }}
        >
          {message.content}
        </div>
      ) : (
        <div style={{ width: "100%", padding: "2px 0" }}>
          {/* Status badge */}
          {message.status === "thinking" || message.status === "generating" ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                marginBottom: "8px",
                color: "#FF9CDA",
                fontSize: "12px",
                fontWeight: 500,
              }}
            >
              <Loader2 size={13} className="animate-spin" />
              <span>
                {message.status === "thinking" ? "Thinking..." : "Generating..."}
              </span>
            </div>
          ) : null}

          {/* Content */}
          <div>{renderFormattedContent(message.content)}</div>

          {/* Changed files list */}
          {message.filesChanged && message.filesChanged.length > 0 && (
            <div
              style={{
                marginTop: "10px",
                background: "rgba(8, 35, 58, 0.8)",
                border: "1px solid rgba(66, 140, 212, 0.2)",
                borderRadius: "10px",
                padding: "10px 12px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: "#64748b",
                  marginBottom: "6px",
                }}
              >
                {message.filesChanged.length} file{message.filesChanged.length > 1 ? "s" : ""} changed
              </div>
              {message.filesChanged.map((f) => (
                <div
                  key={f}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "12px",
                    color: "#94a3b8",
                    padding: "2px 0",
                  }}
                >
                  <FileCode size={12} color="#428CD4" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          )}

          {/* Status indicator */}
          {message.status === "ready" && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "5px",
                marginTop: "8px",
                fontSize: "12px",
                color: "#10B981",
              }}
            >
              <CheckCircle size={13} />
              <span>Done</span>
            </div>
          )}
          {message.status === "error" && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "5px",
                marginTop: "8px",
                fontSize: "12px",
                color: "#f87171",
              }}
            >
              <AlertCircle size={13} />
              <span>Failed</span>
            </div>
          )}

          {/* Action Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginTop: "10px",
              color: "#64748b",
            }}
          >
            {onRevert && (
              <button
                title="Revert"
                onClick={onRevert}
                style={{ background: "transparent", border: "none", color: "#64748b", cursor: "pointer", padding: "4px", display: "flex" }}
                className="hover:text-white"
              >
                <RotateCcw size={14} />
              </button>
            )}
            <button
              title="Good response"
              onClick={() => setLiked(liked === true ? null : true)}
              style={{ background: "transparent", border: "none", color: liked === true ? "#428CD4" : "#64748b", cursor: "pointer", padding: "4px", display: "flex" }}
              className="hover:text-white"
            >
              <ThumbsUp size={14} />
            </button>
            <button
              title="Bad response"
              onClick={() => setLiked(liked === false ? null : false)}
              style={{ background: "transparent", border: "none", color: liked === false ? "#EA4492" : "#64748b", cursor: "pointer", padding: "4px", display: "flex" }}
              className="hover:text-white"
            >
              <ThumbsDown size={14} />
            </button>
            <button
              title="Copy"
              onClick={handleCopy}
              style={{ background: "transparent", border: "none", color: copied ? "#10B981" : "#64748b", cursor: "pointer", padding: "4px", display: "flex" }}
              className="hover:text-white"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
            <button
              title="More"
              style={{ background: "transparent", border: "none", color: "#64748b", cursor: "pointer", padding: "4px", display: "flex" }}
              className="hover:text-white"
            >
              <MoreHorizontal size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
