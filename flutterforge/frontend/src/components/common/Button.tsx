import React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className = "",
      disabled,
      style = {},
      ...props
    },
    ref
  ) => {
    const baseStyles: React.CSSProperties = {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      fontWeight: 600,
      borderRadius: "10px",
      border: "none",
      cursor: "pointer",
      transition: "all 0.15s ease",
      whiteSpace: "nowrap",
      width: fullWidth ? "100%" : "auto",
      opacity: disabled || isLoading ? 0.6 : 1,
    };

    const sizeStyles: Record<string, React.CSSProperties> = {
      sm: { padding: "6px 12px", fontSize: "12px", height: "32px" },
      md: { padding: "10px 20px", fontSize: "13px", height: "40px" },
      lg: { padding: "12px 24px", fontSize: "14px", height: "46px" },
    };

    const variantStyles: Record<string, React.CSSProperties> = {
      primary: {
        background: "linear-gradient(135deg, #004E9A 0%, #EA4492 100%)",
        color: "#ffffff",
        boxShadow: "0 4px 16px rgba(234, 68, 146, 0.3)",
      },
      secondary: {
        background: "rgba(8, 35, 58, 0.8)",
        color: "#e2e8f0",
        border: "1px solid rgba(66, 140, 212, 0.15)",
      },
      ghost: {
        background: "transparent",
        color: "#94a3b8",
      },
      danger: {
        background: "linear-gradient(135deg, #ef4444 0%, #f97316 100%)",
        color: "#ffffff",
        boxShadow: "0 4px 16px rgba(239, 68, 68, 0.3)",
      },
      success: {
        background: "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)",
        color: "#ffffff",
        boxShadow: "0 4px 16px rgba(34, 197, 94, 0.3)",
      },
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        style={{
          ...baseStyles,
          ...sizeStyles[size],
          ...variantStyles[variant],
          ...style,
        }}
        className={className}
        {...props}
      >
        {isLoading ? (
          <svg
            style={{ width: "16px", height: "16px", animation: "spin 0.7s linear infinite" }}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="31.4 31.4"
              style={{ animation: "spin 0.7s linear infinite" }}
            />
          </svg>
        ) : leftIcon ? (
          <span style={{ display: "flex", alignItems: "center" }}>{leftIcon}</span>
        ) : null}
        {children}
        {rightIcon && !isLoading && <span style={{ display: "flex", alignItems: "center" }}>{rightIcon}</span>}
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </button>
    );
  }
);

Button.displayName = "Button";