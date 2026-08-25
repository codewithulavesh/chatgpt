import React from "react";

interface LoaderProps {
  size?: "sm" | "md" | "lg" | "xl";
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const Loader: React.FC<LoaderProps> = ({ size = "md", color = "#428CD4", className = "", style = {} }) => {
  const sizeMap = {
    sm: 16,
    md: 24,
    lg: 32,
    xl: 48,
  };

  const diameter = sizeMap[size];

  return (
    <svg
      width={diameter}
      height={diameter}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ ...style, width: diameter, height: diameter, animation: "spin 0.7s linear infinite" }}
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="31.4 31.4"
      />
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </svg>
  );
};

Loader.displayName = "Loader";

export const Spinner: React.FC<{ size?: "sm" | "md" | "lg"; color?: string }> = ({ size = "md", color = "#428CD4" }) => (
  <Loader size={size} color={color} />
);

export const LoadingOverlay: React.FC<{ message?: string; size?: "sm" | "md" | "lg" }> = ({ message, size = "md" }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "16px",
      padding: "32px",
    }}
  >
    <Loader size={size} />
    {message && <p style={{ fontSize: "14px", color: "#94a3b8", margin: 0 }}>{message}</p>}
  </div>
);

export const InlineLoader: React.FC<{ size?: "sm" | "md"; color?: string }> = ({ size = "sm", color = "#428CD4" }) => (
  <Loader size={size} color={color} style={{ display: "inline-block" }} />
);