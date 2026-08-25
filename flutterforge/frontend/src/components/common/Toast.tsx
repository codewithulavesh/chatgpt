import React, { useState, useEffect, useCallback } from "react";
import { Check, AlertCircle, Info, X } from "lucide-react";

export interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  title: string;
  message?: string;
  duration?: number;
  action?: { label: string; onClick: () => void };
}

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onRemove }) => {
  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 2000,
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        pointerEvents: "none",
      }}
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: Toast; onRemove: (id: string) => void }> = ({ toast, onRemove }) => {
  const [isExiting, setIsExiting] = React.useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => onRemove(toast.id), 200);
    }, toast.duration || 4000);

    return () => clearTimeout(timer);
  }, [toast, onRemove]);

  const icons = {
    success: <Check size={18} color="#22c55e" />,
    error: <AlertCircle size={18} color="#ef4444" />,
    info: <Info size={18} color="#428CD4" />,
    warning: <AlertCircle size={18} color="#f59e0b" />,
  };

  const colors = {
    success: "rgba(34, 197, 94, 0.15)",
    error: "rgba(239, 68, 68, 0.15)",
    info: "rgba(66, 140, 212, 0.15)",
    warning: "rgba(245, 158, 11, 0.15)",
  };

  const borderColors = {
    success: "#22c55e",
    error: "#ef4444",
    info: "#428CD4",
    warning: "#f59e0b",
  };

  return (
    <div
      style={{
        pointerEvents: "auto",
        opacity: isExiting ? 0 : 1,
        transform: isExiting ? "translateX(100%)" : "translateX(0)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: "12px",
          padding: "14px 16px",
          background: "rgba(4, 27, 45, 0.95)",
          backdropFilter: "blur(12px)",
          border: `1px solid ${borderColors[toast.type]}`,
          borderRadius: "12px",
          boxShadow: "0 16px 40px -12px rgba(0,0,0,0.8), 0 0 0 1px rgba(66,140,212,0.1)",
          minWidth: "300px",
          maxWidth: "420px",
        }}
      >
        <div style={{ flexShrink: 0, marginTop: "2px" }}>{icons[toast.type]}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "13px", fontWeight: 600, color: "#ffffff" }}>{toast.title}</div>
          {toast.message && (
            <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "4px", lineHeight: "1.5" }}>
              {toast.message}
            </div>
          )}
          {(() => {
            const action = toast.action;
            if (!action) return null;
            return (
              <button
                onClick={() => {
                  action.onClick();
                  onRemove(toast.id);
                }}
                style={{
                  marginTop: "10px",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  background: "rgba(66, 140, 212, 0.2)",
                  border: "1px solid rgba(66, 140, 212, 0.3)",
                  color: "#428CD4",
                  fontSize: "11px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {action.label}
              </button>
            );
          })()}
        </div>
        <button
          onClick={() => onRemove(toast.id)}
          style={{
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "24px",
            height: "24px",
            borderRadius: "6px",
            background: "transparent",
            border: "none",
            color: "#64748b",
            cursor: "pointer",
            marginLeft: "8px",
            opacity: 0.6,
            transition: "all 0.15s ease",
          }}
          className="hover:bg-blue-500/10 hover:text-blue-400"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
};

export const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback((title: string, message?: string, duration?: number) =>
    addToast({ type: "success", title, message, duration }),
    [addToast]
  );

  const error = useCallback((title: string, message?: string, duration?: number) =>
    addToast({ type: "error", title, message, duration: duration || 6000 }),
    [addToast]
  );

  const info = useCallback((title: string, message?: string, duration?: number) =>
    addToast({ type: "info", title, message, duration }),
    [addToast]
  );

  const warning = useCallback((title: string, message?: string, duration?: number) =>
    addToast({ type: "warning", title, message, duration }),
    [addToast]
  );

  return { toasts, addToast, removeToast, success, error, info, warning };
}