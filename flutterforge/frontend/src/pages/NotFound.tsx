import React from "react";
import { useNavigate } from "react-router-dom";
import { Flame, Home, ArrowLeft } from "lucide-react";

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        background:
          "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(0,78,154,0.45) 0%, transparent 70%), #020d18",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: "56px",
          height: "56px",
          borderRadius: "16px",
          background: "linear-gradient(135deg, #EA4492 0%, #428CD4 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "24px",
          boxShadow: "0 0 24px rgba(234, 68, 146, 0.45)",
        }}
      >
        <Flame size={30} color="#ffffff" />
      </div>

      <h1
        className="font-display"
        style={{
          fontSize: "72px",
          fontWeight: 800,
          background: "linear-gradient(135deg, #428CD4 0%, #FF9CDA 50%, #EA4492 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          marginBottom: "8px",
          lineHeight: 1,
        }}
      >
        404
      </h1>
      <p style={{ fontSize: "18px", fontWeight: 600, color: "#e2e8f0", marginBottom: "6px" }}>
        Page not found
      </p>
      <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "28px", maxWidth: "320px" }}>
        The page you're looking for doesn't exist or has been moved.
      </p>

      <div style={{ display: "flex", gap: "10px" }}>
        <button className="btn-ghost" onClick={() => navigate(-1)}>
          <ArrowLeft size={14} />
          Go Back
        </button>
        <button className="btn-primary" onClick={() => navigate("/")}>
          <Home size={14} />
          Home
        </button>
      </div>
    </div>
  );
};