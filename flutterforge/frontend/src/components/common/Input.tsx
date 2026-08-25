import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className = "", style = {}, ...props }, ref) => {
    const inputId = React.useId();

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
        {label && (
          <label
            htmlFor={inputId}
            style={{
              fontSize: "12px",
              fontWeight: 500,
              color: "#e2e8f0",
            }}
          >
            {label}
          </label>
        )}
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          {leftIcon && (
            <span
              style={{
                position: "absolute",
                left: "12px",
                color: "#64748b",
                pointerEvents: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={className}
            style={{
              width: "100%",
              padding: leftIcon ? "10px 12px 10px 44px" : "10px 12px",
              paddingRight: rightIcon ? "44px" : "12px",
              borderRadius: "8px",
              background: "rgba(8, 35, 58, 0.8)",
              border: `1px solid ${error ? "rgba(239, 68, 68, 0.4)" : "rgba(66, 140, 212, 0.12)"}`,
              color: "#ffffff",
              fontSize: "13px",
              fontFamily: "inherit",
              outline: "none",
              transition: "border-color 0.15s ease, box-shadow 0.15s ease",
              ...style,
            }}
            {...props}
          />
          {rightIcon && (
            <span
              style={{
                position: "absolute",
                right: "12px",
                color: "#64748b",
                pointerEvents: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {rightIcon}
            </span>
          )}
        </div>
        {error && (
          <p style={{ fontSize: "11px", color: "#ef4444", margin: 0 }}>{error}</p>
        )}
        {helperText && !error && (
          <p style={{ fontSize: "11px", color: "#64748b", margin: 0 }}>{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";