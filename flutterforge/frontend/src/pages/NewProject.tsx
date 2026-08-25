import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Flame,
  ArrowLeft,
  ArrowUp,
  Sparkles,
  Code2,
  Globe,
  ShoppingBag,
  Wallet,
  Heart,
  Dumbbell,
  BookOpen,
} from "lucide-react";
import { projectApi } from "../services/projectApi";

const TEMPLATES = [
  {
    icon: <Globe size={14} color="#428CD4" />,
    label: "Travel App",
    prompt:
      "Build a travel exploration app with place discovery, map view, trip planning, expense tracker",
  },
  {
    icon: <Dumbbell size={14} color="#EA4492" />,
    label: "Fitness Tracker",
    prompt:
      "Create a fitness app with daily workout logging, calorie tracking, animated progress charts, and dark theme",
  },
  {
    icon: <ShoppingBag size={14} color="#FF9CDA" />,
    label: "E-Commerce Store",
    prompt:
      "Build a modern shopping app with product carousel, search filters, cart management, and checkout flow",
  },
  {
    icon: <Wallet size={14} color="#38BDF8" />,
    label: "Finance Wallet",
    prompt:
      "Create a personal finance wallet app with transaction history, monthly budgets, balance charts, and category spending",
  },
  {
    icon: <Heart size={14} color="#f87171" />,
    label: "Social Feed",
    prompt:
      "Build an Instagram-like social app with photo feed, stories, likes, comments and profile pages",
  },
  {
    icon: <BookOpen size={14} color="#a78bfa" />,
    label: "Learning Platform",
    prompt:
      "Create an e-learning app with video courses, quiz engine, progress tracking, and streak system",
  },
];

export const NewProject: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!name.trim() || !prompt.trim() || isCreating) return;
    setIsCreating(true);
    setError(null);

    try {
      const project = await projectApi.create(name.trim(), prompt.trim());
      navigate(`/workspace/${project.id}`, { state: { initialPrompt: prompt.trim() } });
    } catch {
      // Backend unavailable — proceed locally
      const tempId = "project-" + Date.now();
      navigate(`/workspace/${tempId}`, { state: { initialPrompt: prompt.trim() } });
    } finally {
      setIsCreating(false);
    }
  };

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
        padding: "24px",
        overflowY: "auto",
      }}
    >
      {/* Header */}
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "40px",
        }}
      >
        <button className="btn-ghost" onClick={() => navigate(-1)}>
          <ArrowLeft size={15} />
          Back
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #EA4492 0%, #428CD4 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Flame size={16} color="#ffffff" />
          </div>
          <span style={{ fontSize: "15px", fontWeight: 800, color: "#ffffff" }}>FlutterForge</span>
        </div>
      </div>

      {/* Form */}
      <div style={{ maxWidth: "680px", width: "100%" }}>
        <h1 className="font-display" style={{ fontSize: "30px", fontWeight: 800, color: "#ffffff", marginBottom: "8px", textAlign: "center" }}>
          Create a New Project
        </h1>
        <p style={{ fontSize: "14px", color: "#94a3b8", textAlign: "center", marginBottom: "32px" }}>
          Name your app, describe what it should do, and the agent will build it.
        </p>

        <div className="glass-panel" style={{ borderRadius: "20px", padding: "24px" }}>
          <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#e2e8f0", marginBottom: "8px" }}>
            Project Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My Awesome App"
            maxLength={80}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "10px",
              background: "rgba(8, 35, 58, 0.8)",
              border: "1px solid rgba(66, 140, 212, 0.18)",
              color: "#ffffff",
              fontSize: "14px",
              outline: "none",
              marginBottom: "20px",
              fontFamily: "inherit",
            }}
          />

          <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#e2e8f0", marginBottom: "8px" }}>
            What should the app do?
          </label>
          <textarea
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your app: screens, features, data models, design preferences..."
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "10px",
              background: "rgba(8, 35, 58, 0.8)",
              border: "1px solid rgba(66, 140, 212, 0.18)",
              color: "#ffffff",
              fontSize: "14px",
              lineHeight: "1.55",
              outline: "none",
              resize: "vertical",
              fontFamily: "inherit",
              marginBottom: "8px",
            }}
          />
          <div style={{ fontSize: "11px", color: "#64748b", textAlign: "right", marginBottom: "20px" }}>
            {prompt.length}/20000
          </div>

          {error && (
            <p style={{ fontSize: "13px", color: "#ef4444", marginBottom: "16px" }}>{error}</p>
          )}

          <button
            onClick={handleCreate}
            disabled={!name.trim() || !prompt.trim() || isCreating}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "13px 24px",
              borderRadius: "12px",
              border: "none",
              fontWeight: 700,
              fontSize: "14px",
              cursor: name.trim() && prompt.trim() && !isCreating ? "pointer" : "not-allowed",
              background:
                name.trim() && prompt.trim() && !isCreating
                  ? "linear-gradient(135deg, #004E9A 0%, #EA4492 100%)"
                  : "rgba(255,255,255,0.08)",
              color: name.trim() && prompt.trim() && !isCreating ? "#ffffff" : "#475569",
              boxShadow:
                name.trim() && prompt.trim() && !isCreating
                  ? "0 4px 20px rgba(234, 68, 146, 0.4)"
                  : "none",
              transition: "all 0.2s ease",
            }}
          >
            {isCreating ? (
              <>
                <div
                  style={{
                    width: "15px",
                    height: "15px",
                    border: "2px solid rgba(255,255,255,0.4)",
                    borderTopColor: "#ffffff",
                    borderRadius: "50%",
                    animation: "spin 0.7s linear infinite",
                  }}
                />
                Creating...
              </>
            ) : (
              <>
                <Sparkles size={15} />
                Build My App
                <ArrowUp size={15} />
              </>
            )}
          </button>
        </div>

        {/* Templates */}
        <div style={{ marginTop: "32px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
            <Code2 size={14} color="#428CD4" />
            <span style={{ fontSize: "13px", fontWeight: 600, color: "#e2e8f0" }}>
              Or start from a template idea
            </span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {TEMPLATES.map((t, idx) => (
              <button
                key={idx}
                onClick={() => setPrompt(t.prompt)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "7px",
                  padding: "8px 14px",
                  borderRadius: "14px",
                  background: "rgba(8, 35, 58, 0.75)",
                  border: "1px solid rgba(66, 140, 212, 0.2)",
                  color: "#94a3b8",
                  fontSize: "12.5px",
                  fontWeight: 500,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
                className="hover:border-pink-500 hover:text-white hover:-translate-y-0.5"
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};