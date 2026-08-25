import React from "react";
import {
  Loader2,
  Check,
  AlertCircle,
  Sparkles,
  Zap,
} from "lucide-react";
import { ChatMessage, AgentStep } from "../../types";

interface ChatMessageItemProps {
  message: ChatMessage;
  index: number;
}

const statusColors: Record<string, string> = {
  thinking: "#428CD4",
  generating: "#EA4492",
  analyzing: "#f59e0b",
  ready: "#22c55e",
  error: "#ef4444",
};

const getStatusBg = (status: string) => `${statusColors[status] || "#428CD4"}15`;
const getStatusColor = (status: string) => statusColors[status] || "#428CD4";

function AgentStepItem({ step, index }: { step: AgentStep; index: number }) {
  const stepStatusColors: Record<string, string> = {
    pending: "#64748b",
    running: "#428CD4",
    completed: "#22c55e",
    failed: "#ef4444",
  };

  const getStepBorder = (status: string) => `1px solid ${stepStatusColors[status] || "#64748b"}33`;

  const statusIcons = {
    pending: React.createElement("span", { style: { width: "12px", height: "12px", borderRadius: "50%", background: "#64748b" } }),
    running: React.createElement(Loader2, { size: 12, color: "#428CD4", className: "animate-spin" }),
    completed: React.createElement(Check, { size: 12, color: "#22c55e" }),
    failed: React.createElement(AlertCircle, { size: 12, color: "#ef4444" }),
  };

  return React.createElement(
    "div",
    {
      style: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 10px",
        background: "rgba(8, 35, 58, 0.6)",
        borderRadius: "8px",
        border: getStepBorder(step.status),
      },
    },
    statusIcons[step.status],
    React.createElement(
      "div",
      { style: { flex: 1, textAlign: "left", minWidth: 0 } },
      React.createElement("div", { style: { fontSize: "12px", fontWeight: 500, color: "#e2e8f0" } }, step.description),
      step.path && React.createElement(
        "div",
        { style: { fontSize: "10px", color: "#64748b", fontFamily: "JetBrains Mono, monospace" } },
        step.path
      )
    ),
    step.durationMs && React.createElement(
      "span",
      { style: { fontSize: "10px", color: "#64748b" } },
      `${step.durationMs}ms`
    )
  );
}

export function ChatMessageItem({ message, index }: { message: any; index: number }) {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";

  const statusColors: Record<string, string> = {
    thinking: "#428CD4",
    generating: "#EA4492",
    analyzing: "#f59e0b",
    ready: "#22c55e",
    error: "#ef4444",
  };

  const getStatusBg = (status: string) => `${statusColors[status] || "#428CD4"}15`;
  const getStatusColor = (status: string) => statusColors[status] || "#428CD4";

  if (isSystem) {
    return React.createElement(
      "div",
      {
        key: index,
        style: {
          textAlign: "center",
          padding: "8px 12px",
          color: "#64748b",
          fontSize: "12px",
          background: "rgba(66, 140, 212, 0.06)",
          borderRadius: "8px",
          border: "1px solid rgba(66, 140, 212, 0.1)",
        },
      },
      message.content
    );
  }

  return React.createElement(
    "div",
    {
      key: index,
      style: {
        display: "flex",
        gap: "10px",
        alignItems: "flex-start",
        animation: "fadeInUp 0.3s ease",
      },
    },
    React.createElement(
      "div",
      {
        style: {
          width: "28px",
          height: "28px",
          borderRadius: "7px",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: isUser
            ? "linear-gradient(135deg, #EA4492 0%, #428CD4 100%)"
            : "rgba(66, 140, 212, 0.15)",
          boxShadow: isUser ? "0 0 8px rgba(234, 68, 146, 0.3)" : "none",
        },
      },
      isUser
        ? React.createElement(Sparkles, { size: 13, color: "#ffffff" })
        : React.createElement(Zap, { size: 13, color: "#428CD4" })
    ),
    React.createElement(
      "div",
      { style: { flex: 1, minWidth: 0 } },
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" } },
        React.createElement(
          "span",
          { style: { fontSize: "12px", fontWeight: 600, color: isUser ? "#ffffff" : "#428CD4" } },
          isUser ? "You" : "Agent"
        ),
        React.createElement("span", { style: { fontSize: "11px", color: "#64748b" } }, message.timestamp),
        message.status && React.createElement(
          "span",
          {
            style: {
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "2px 8px",
              borderRadius: "6px",
              background: getStatusBg(message.status),
              color: getStatusColor(message.status),
              fontSize: "10px",
              fontWeight: 600,
              textTransform: "capitalize",
            },
          },
          message.status === "thinking" && React.createElement(Loader2, { size: 9 }),
          message.status === "ready" && React.createElement(Check, { size: 9 }),
          message.status === "error" && React.createElement(AlertCircle, { size: 9 }),
          message.status
        )
      ),
      React.createElement(
        "div",
        {
          style: {
            color: isUser ? "#e2e8f0" : "#cbd5e1",
            fontSize: "13px",
            lineHeight: "1.55",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          },
        },
        message.content
      ),
      message.steps && message.steps.length > 0 && React.createElement(
        "div",
        { style: { marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px" } },
        message.steps.map((step: any, i: number) => React.createElement(AgentStepItem, { key: step.id, step, index: i }))
      ),
      message.filesChanged && message.filesChanged.length > 0 && React.createElement(
        "div",
        { style: { marginTop: "10px", display: "flex", flexDirection: "column", gap: "4px" } },
        React.createElement("span", { style: { fontSize: "11px", color: "#64748b", fontWeight: 600 } }, "Files changed:"),
        message.filesChanged.slice(0, 5).map((f: string, i: number) =>
          React.createElement(
            "div",
            {
              key: i,
              style: {
                fontSize: "11px",
                color: "#94a3b8",
                fontFamily: "JetBrains Mono, monospace",
                padding: "2px 8px",
                background: "rgba(66, 140, 212, 0.08)",
                borderRadius: "4px",
                display: "inline-block",
              },
            },
            f
          )
        ),
        message.filesChanged.length > 5 && React.createElement(
          "span",
          { style: { fontSize: "11px", color: "#64748b" } },
          `+${message.filesChanged.length - 5} more`
        )
      )
    )
  );
}