import React from "react";
import { Scan, Type, Paintbrush, MessageSquare, MousePointerClick } from "lucide-react";

export type InspectorTool = "select" | "text" | "style" | "comment" | null;

interface FloatingInspectorProps {
  activeTool: InspectorTool;
  onToolSelect: (tool: InspectorTool) => void;
}

export const FloatingInspector: React.FC<FloatingInspectorProps> = ({
  activeTool,
  onToolSelect,
}) => {
  const toggle = (tool: InspectorTool) => {
    onToolSelect(activeTool === tool ? null : tool);
  };

  return (
    <div className="floating-inspector">
      <button
        title="Visual Select & Click-to-Edit"
        className={`inspector-tool ${activeTool === "select" ? "active" : ""}`}
        onClick={() => toggle("select")}
      >
        <Scan size={15} />
      </button>

      <button
        title="Edit Text"
        className={`inspector-tool ${activeTool === "text" ? "active" : ""}`}
        onClick={() => toggle("text")}
      >
        <Type size={15} />
      </button>

      <button
        title="Edit Styles & Colors"
        className={`inspector-tool ${activeTool === "style" ? "active" : ""}`}
        onClick={() => toggle("style")}
      >
        <Paintbrush size={15} />
      </button>

      <button
        title="Add Comment"
        className={`inspector-tool ${activeTool === "comment" ? "active" : ""}`}
        onClick={() => toggle("comment")}
      >
        <MessageSquare size={15} />
      </button>
    </div>
  );
};
