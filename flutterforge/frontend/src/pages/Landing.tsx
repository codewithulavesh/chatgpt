import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Flame,
  ArrowUp,
  Sparkles,
  Code2,
  Smartphone,
  Globe,
  ShoppingBag,
  Wallet,
  Heart,
  Dumbbell,
  Camera,
  BookOpen,
  Plus,
} from "lucide-react";
import { projectApi } from "../services/projectApi";

const SUGGESTIONS = [
  {
    icon: <Globe size={14} color="#428CD4" />,
    label: "Travel App",
    prompt:
      "Build a travel exploration app with place discovery, map view, trip planning, expense tracker, and Supabase auth",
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
      "Build an Instagram-like social app with photo feed, stories, likes, comments, DMs, and Firebase backend",
  },
  {
    icon: <BookOpen size={14} color="#a78bfa" />,
    label: "Learning Platform",
    prompt:
      "Create an e-learning app with video courses, quiz engine, progress tracking, and streak system",
  },
];

export const Landing: React.FC = () => {
  const [prompt, setPrompt] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();

  const handleStart = async (textToUse?: string) => {
    const finalPrompt = textToUse || prompt;
    if (!finalPrompt.trim() || isCreating) return;

    setIsCreating(true);
    try {
      // Try to create project via backend
      const project = await projectApi.create(
        "FlutterForge App " + Date.now().toString().slice(-4),
        finalPrompt
      );
      navigate(`/workspace/${project.id}`, { state: { initialPrompt: finalPrompt } });
    } catch {
      // Backend unavailable — just navigate with a temp ID
      const tempId = "project-" + Date.now();
      navigate(`/workspace/${tempId}`, { state: { initialPrompt: finalPrompt } });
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
        justifyContent: "center",
        padding: "24px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background glow blobs */}
      <div
        style={{
          position: "absolute",
          top: "-200px",
          right: "-200px",
          width: "600px",
          height: "600px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(234,68,146,0.15) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-100px",
          left: "-100px",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(66,140,212,0.12) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Top Navigation */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: "20px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(66, 140, 212, 0.1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "9px",
              background: "linear-gradient(135deg, #EA4492 0%, #428CD4 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 16px rgba(234, 68, 146, 0.45)",
            }}
          >
            <Flame size={18} color="#ffffff" />
          </div>
          <span style={{ fontSize: "17px", fontWeight: 800, color: "#ffffff" }}>
            FlutterForge
          </span>
          <span
            style={{
              fontSize: "10px",
              background: "rgba(234, 68, 146, 0.18)",
              color: "#FF9CDA",
              padding: "2px 8px",
              borderRadius: "10px",
              border: "1px solid rgba(234, 68, 146, 0.3)",
              fontWeight: 600,
              letterSpacing: "0.04em",
            }}
          >
            LOVABLE FOR FLUTTER
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            className="btn-ghost"
            style={{ fontSize: "13px" }}
            onClick={() => navigate("/dashboard")}
          >
            Dashboard
          </button>
          <button
            className="btn-ghost"
            style={{ fontSize: "13px" }}
            onClick={() => navigate("/workspace/demo-project")}
          >
            Open Demo
          </button>
          <button className="btn-upgrade" style={{ fontSize: "13px" }}>
            <Sparkles size={13} />
            Get Pro
          </button>
        </div>
      </div>

      {/* Hero Content */}
      <div
        style={{
          maxWidth: "800px",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: "28px",
          position: "relative",
          zIndex: 2,
          marginTop: "32px",
        }}
      >
        {/* Badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            padding: "6px 16px",
            borderRadius: "20px",
            background: "rgba(66, 140, 212, 0.12)",
            border: "1px solid rgba(66, 140, 212, 0.25)",
            color: "#428CD4",
            fontSize: "13px",
            fontWeight: 600,
            boxShadow: "0 0 24px rgba(66, 140, 212, 0.18)",
          }}
        >
          <Sparkles size={13} color="#EA4492" />
          <span>Generate production-ready Flutter apps in seconds</span>
        </div>

        {/* Hero Headline */}
        <div>
          <h1
            className="font-display"
            style={{
              fontSize: "clamp(36px, 6vw, 60px)",
              fontWeight: 800,
              lineHeight: "1.12",
              letterSpacing: "-0.025em",
              color: "#ffffff",
              marginBottom: "14px",
            }}
          >
            Build Flutter apps with{" "}
            <span className="gradient-text">Lovable AI</span>
          </h1>
          <p
            style={{
              fontSize: "17px",
              color: "#94a3b8",
              lineHeight: "1.6",
              maxWidth: "560px",
              margin: "0 auto",
            }}
          >
            Describe your app, and FlutterForge will plan the{" "}
            <code
              style={{
                background: "rgba(66, 140, 212, 0.15)",
                color: "#FF9CDA",
                padding: "1px 6px",
                borderRadius: "4px",
                fontSize: "14px",
                fontFamily: "JetBrains Mono, monospace",
              }}
            >
              lib/
            </code>{" "}
            architecture and write every file using Clean Architecture, Riverpod, and GoRouter.
          </p>
        </div>

        {/* Main Prompt Box */}
        <div
          className="glass-panel"
          style={{
            width: "100%",
            borderRadius: "22px",
            padding: "18px 20px 14px",
            boxShadow:
              "0 24px 50px -12px rgba(0,0,0,0.8), 0 0 40px rgba(66, 140, 212, 0.12)",
            marginTop: "4px",
          }}
        >
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleStart();
              }
            }}
            placeholder="Build a travel app with maps, itinerary planner, expense tracker, and Supabase auth..."
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#ffffff",
              fontSize: "15px",
              lineHeight: "1.55",
              resize: "none",
              fontFamily: "inherit",
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "12px",
              paddingTop: "10px",
              borderTop: "1px solid rgba(66, 140, 212, 0.14)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Code2 size={13} color="#428CD4" />
              <span style={{ fontSize: "12px", color: "#475569" }}>
                Riverpod 2.x • GoRouter • Clean Architecture • Material 3
              </span>
            </div>

            <button
              onClick={() => handleStart()}
              disabled={!prompt.trim() || isCreating}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "7px",
                padding: "9px 20px",
                borderRadius: "14px",
                border: "none",
                fontWeight: 700,
                fontSize: "14px",
                cursor: prompt.trim() && !isCreating ? "pointer" : "not-allowed",
                background:
                  prompt.trim() && !isCreating
                    ? "linear-gradient(135deg, #004E9A 0%, #EA4492 100%)"
                    : "rgba(255,255,255,0.08)",
                color: prompt.trim() && !isCreating ? "#ffffff" : "#475569",
                boxShadow:
                  prompt.trim() && !isCreating
                    ? "0 4px 20px rgba(234, 68, 146, 0.4)"
                    : "none",
                transition: "all 0.2s ease",
              }}
            >
              {isCreating ? (
                <>
                  <div
                    style={{
                      width: "14px",
                      height: "14px",
                      border: "2px solid rgba(255,255,255,0.4)",
                      borderTopColor: "#ffffff",
                      borderRadius: "50%",
                      animation: "spin 0.7s linear infinite",
                    }}
                  />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <span>Build App</span>
                  <ArrowUp size={15} />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Suggestion Chips */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "8px",
            marginTop: "-4px",
          }}
        >
          {SUGGESTIONS.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleStart(s.prompt)}
              disabled={isCreating}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "7px",
                padding: "7px 14px",
                borderRadius: "14px",
                background: "rgba(8, 35, 58, 0.75)",
                border: "1px solid rgba(66, 140, 212, 0.2)",
                color: "#94a3b8",
                fontSize: "12.5px",
                fontWeight: 500,
                cursor: isCreating ? "not-allowed" : "pointer",
                transition: "all 0.2s ease",
              }}
              className="hover:border-pink-500 hover:text-white hover:-translate-y-0.5"
            >
              {s.icon}
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        {/* Feature pills at bottom */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            marginTop: "4px",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {[
            { icon: <Smartphone size={13} />, label: "iOS & Android" },
            { icon: <Globe size={13} />, label: "Flutter Web" },
            { icon: <Code2 size={13} />, label: "Open Source" },
          ].map(({ icon, label }, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "12px",
                color: "#64748b",
              }}
            >
              {React.cloneElement(icon as React.ReactElement<{ color?: string }>, { color: "#428CD4" })}
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
