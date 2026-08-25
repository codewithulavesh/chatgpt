import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Flame, Plus, Search, FolderOpen, Clock, Trash2, Sparkles, Zap } from "lucide-react";
import { projectApi, ProjectData } from "../services/projectApi";

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await projectApi.list();
      setProjects(data);
    } catch {
      setProjects([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await projectApi.delete(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch {
      // Silently fail if backend unavailable
    }
  };

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        background:
          "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(0,78,154,0.45) 0%, transparent 70%), #020d18",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 32px",
          borderBottom: "1px solid rgba(66, 140, 212, 0.12)",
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
            }}
          >
            <Flame size={18} color="#ffffff" />
          </div>
          <span style={{ fontSize: "17px", fontWeight: 800, color: "#ffffff" }}>
            FlutterForge
          </span>
        </div>
        <button className="btn-primary" onClick={() => navigate("/new")}>
          <Plus size={14} />
          New Project
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: "32px", maxWidth: "1200px", margin: "0 auto", width: "100%" }}>
        <h1 className="font-display" style={{ fontSize: "28px", fontWeight: 800, color: "#ffffff", marginBottom: "8px" }}>
          Your Projects
        </h1>
        <p style={{ fontSize: "14px", color: "#94a3b8", marginBottom: "24px" }}>
          All your Flutter apps generated with AI, ready to edit and export.
        </p>

        {/* Search */}
        <div style={{ position: "relative", marginBottom: "24px", maxWidth: "400px" }}>
          <Search size={15} color="#64748b" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 14px 10px 40px",
              borderRadius: "10px",
              background: "rgba(8, 35, 58, 0.8)",
              border: "1px solid rgba(66, 140, 212, 0.15)",
              color: "#ffffff",
              fontSize: "13px",
              outline: "none",
            }}
          />
        </div>

        {/* Grid */}
        {isLoading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "64px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                border: "3px solid rgba(66, 140, 212, 0.3)",
                borderTopColor: "#428CD4",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }}
            />
          </div>
        ) : filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "80px 24px",
              background: "rgba(8, 35, 58, 0.5)",
              borderRadius: "20px",
              border: "1px dashed rgba(66, 140, 212, 0.2)",
            }}
          >
            <Sparkles size={44} color="rgba(66, 140, 212, 0.5)" style={{ marginBottom: "16px" }} />
            <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#e2e8f0", marginBottom: "8px" }}>
              No projects yet
            </h2>
            <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "20px" }}>
              Describe your dream app and let FlutterForge build it.
            </p>
            <button className="btn-upgrade" onClick={() => navigate("/new")}>
              <Zap size={13} />
              Create Your First App
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "16px",
            }}
          >
            {filtered.map((project) => (
              <div
                key={project.id}
                onClick={() => navigate(`/workspace/${project.id}`)}
                style={{
                  background: "rgba(8, 35, 58, 0.7)",
                  border: "1px solid rgba(66, 140, 212, 0.18)",
                  borderRadius: "16px",
                  padding: "20px",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
                className="hover:border-pink-500 hover:-translate-y-0.5"
              >
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "12px" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      background: "linear-gradient(135deg, rgba(66,140,212,0.25), rgba(234,68,146,0.25))",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <FolderOpen size={17} color="#428CD4" />
                  </div>
                  <button
                    onClick={(e) => handleDelete(project.id, e)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "26px",
                      height: "26px",
                      borderRadius: "6px",
                      background: "transparent",
                      border: "none",
                      color: "#64748b",
                      cursor: "pointer",
                    }}
                    className="hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <h3 style={{ fontSize: "15px", fontWeight: 700, color: "#ffffff", marginBottom: "6px" }}>
                  {project.name}
                </h3>
                {project.description && (
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#94a3b8",
                      lineHeight: "1.5",
                      marginBottom: "12px",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {project.description}
                  </p>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "auto" }}>
                  <Clock size={11} color="#64748b" />
                  <span style={{ fontSize: "11px", color: "#64748b" }}>
                    {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : "Recently"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};