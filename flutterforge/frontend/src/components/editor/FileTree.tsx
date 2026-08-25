import React, { useState, useMemo } from "react";
import { ChevronRight, ChevronDown, Folder, File, Search, Filter, RefreshCw } from "lucide-react";
import { ProjectFile } from "../../types";

interface FileTreeNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: FileTreeNode[];
  isExpanded?: boolean;
}

interface FileTreeProps {
  files: ProjectFile[];
  selectedFile: string | null;
  openFiles: string[];
  onSelectFile: (path: string) => void;
}

export const FileTree: React.FC<FileTreeProps> = ({
  files,
  selectedFile,
  openFiles,
  onSelectFile,
}) => {
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set(["lib"]));
  const [searchQuery, setSearchQuery] = useState("");
  const [showOnlyDart, setShowOnlyDart] = useState(false);

  const fileTree = useMemo(() => buildFileTree(files), [files]);

  const filteredTree = useMemo(() => {
    if (!searchQuery && !showOnlyDart) return fileTree;
    return filterTree(fileTree, searchQuery.toLowerCase(), showOnlyDart);
  }, [fileTree, searchQuery, showOnlyDart]);

  const toggleExpand = (path: string) => {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const handleFileClick = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectFile(path);
  };

  const renderNode = (node: FileTreeNode, depth = 0): React.ReactNode => {
    const isExpanded = expandedPaths.has(node.path);
    const isSelected = selectedFile === node.path;
    const isOpen = openFiles.includes(node.path);

    if (node.type === "file") {
      return (
        <div
          key={node.path}
          onClick={(e) => handleFileClick(node.path, e)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: `${depth > 0 ? "4px" : "6px"} ${depth > 0 ? depth * 16 + 8 : 8}px ${depth > 0 ? "4px" : "6px"} 8px`,
            borderRadius: "6px",
            background: isSelected
              ? "rgba(66, 140, 212, 0.12)"
              : "transparent",
            color: isSelected ? "#ffffff" : isOpen ? "#428CD4" : "#94a3b8",
            cursor: "pointer",
            transition: "background 0.1s ease",
            borderLeft: isSelected ? "2px solid #428CD4" : "2px solid transparent",
          }}
          className="hover:bg-blue-500/05"
        >
          <File size={13} color={isSelected ? "#428CD4" : isOpen ? "#428CD4" : "#64748b"} />
          <span
            style={{
              fontSize: "12px",
              fontWeight: isSelected ? 600 : isOpen ? 500 : 400,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {node.name}
          </span>
        </div>
      );
    }

    const hasVisibleChildren = node.children && node.children.length > 0;
    if (!hasVisibleChildren) return null;

    return (
      <div key={node.path}>
        <div
          onClick={() => toggleExpand(node.path)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: `${depth > 0 ? "4px" : "6px"} ${depth > 0 ? depth * 16 + 8 : 8}px ${depth > 0 ? "4px" : "6px"} 8px`,
            borderRadius: "6px",
            color: "#94a3b8",
            cursor: "pointer",
            transition: "background 0.1s ease",
          }}
          className="hover:bg-blue-500/05"
        >
          {isExpanded ? (
            <ChevronDown size={13} color="#428CD4" />
          ) : (
            <ChevronRight size={13} />
          )}
          <Folder size={13} />
          <span
            style={{
              fontSize: "12px",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            {node.name}
          </span>
        </div>

        {isExpanded && (
          <div style={{ borderLeft: "1px solid rgba(66, 140, 212, 0.08)", marginLeft: "10px" }}>
            {node.children?.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: "280px",
        minWidth: "240px",
        maxWidth: "380px",
        background: "#041B2D",
        borderRight: "1px solid rgba(66, 140, 212, 0.12)",
        overflow: "hidden",
      }}
    >
      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px 12px",
          borderBottom: "1px solid rgba(66, 140, 212, 0.12)",
          background: "rgba(2, 13, 24, 0.6)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div style={{ position: "relative", flex: 1 }}>
          <Search size={14} color="#64748b" style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "6px 36px 6px 10px",
              borderRadius: "6px",
              background: "rgba(8, 35, 58, 0.8)",
              border: "1px solid rgba(66, 140, 212, 0.1)",
              color: "#ffffff",
              fontSize: "12px",
              outline: "none",
            }}
          />
        </div>
        <div style={{ display: "flex", gap: "4px" }}>
          <button
            onClick={() => setShowOnlyDart(!showOnlyDart)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "4px 8px",
              borderRadius: "6px",
              background: showOnlyDart ? "rgba(66, 140, 212, 0.2)" : "transparent",
              border: `1px solid ${showOnlyDart ? "rgba(66, 140, 212, 0.4)" : "rgba(66, 140, 212, 0.1)"}`,
              color: showOnlyDart ? "#428CD4" : "#64748b",
              fontSize: "11px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <Filter size={11} />
            <span>Dart</span>
          </button>
          <button
            onClick={() => {
              // Force refresh
              window.dispatchEvent(new CustomEvent("refresh-file-tree"));
            }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "28px",
              height: "28px",
              borderRadius: "6px",
              background: "transparent",
              border: "1px solid rgba(66, 140, 212, 0.1)",
              color: "#64748b",
              cursor: "pointer",
            }}
            className="hover:bg-blue-500/10 hover:border-blue-500/30 hover:text-blue-400"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* Tree */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "8px 4px",
        }}
      >
        {filteredTree.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "#475569",
              padding: "24px 16px",
              textAlign: "center",
            }}
          >
            <Folder size={32} color="rgba(66, 140, 212, 0.3)" style={{ marginBottom: "12px" }} />
            <p style={{ fontSize: "13px", fontWeight: 500, color: "#64748b" }}>
              {searchQuery ? "No matching files" : "No files yet"}
            </p>
            {searchQuery && (
              <p style={{ fontSize: "11px", color: "#475569", marginTop: "4px" }}>
                Try adjusting your search
              </p>
            )}
          </div>
        ) : (
          filteredTree.map((node) => renderNode(node))
        )}
      </div>
    </div>
  );
};

function buildFileTree(files: ProjectFile[]): FileTreeNode[] {
  interface BuildNode extends Omit<FileTreeNode, "children"> {
    children: Map<string, BuildNode>;
  }

  const root: Map<string, BuildNode> = new Map();

  for (const file of files) {
    const parts = file.path.split("/");
    let currentPath = "";
    let currentLevel = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      currentPath = currentPath ? `${currentPath}/${part}` : part;

      let node = currentLevel.get(part);
      if (!node) {
        const isFile = i === parts.length - 1;
        node = {
          name: part,
          path: currentPath,
          type: isFile ? "file" : "directory",
          children: new Map<string, BuildNode>(),
        };
        currentLevel.set(part, node);
      }
      currentLevel = node.children;
    }
  }

  function convertToArray(nodes: Map<string, BuildNode>): FileTreeNode[] {
    return Array.from(nodes.values())
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === "directory" ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
      .map((node): FileTreeNode => ({
        name: node.name,
        path: node.path,
        type: node.type,
        children:
          node.type === "directory" && node.children.size > 0
            ? convertToArray(node.children)
            : undefined,
      }));
  }

  return convertToArray(root);
}

function filterTree(
  tree: FileTreeNode[],
  query: string,
  onlyDart: boolean
): FileTreeNode[] {
  return tree
    .map((node) => {
      const matchesQuery = !query || node.name.toLowerCase().includes(query);
      const matchesDart = !onlyDart || node.type === "file" || node.path.endsWith(".dart");

      if (node.type === "file") {
        return matchesQuery && matchesDart ? node : null;
      }

      const filteredChildren = node.children
        ? filterTree(node.children, query, onlyDart)
        : [];

      const hasMatchingChildren = filteredChildren.length > 0;
      const selfMatches = matchesQuery && matchesDart;

      if (selfMatches || hasMatchingChildren) {
        return {
          ...node,
          children: filteredChildren,
        };
      }

      return null;
    })
    .filter(Boolean) as FileTreeNode[];
}