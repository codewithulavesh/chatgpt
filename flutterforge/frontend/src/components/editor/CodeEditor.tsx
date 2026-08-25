import React, { useEffect, useRef, useState, useCallback } from "react";
import type * as MonacoNS from "monaco-editor";
import { initMonaco } from "../../lib/monaco";
import { X, FileText } from "lucide-react";
import { ProjectFile } from "../../types";

interface CodeEditorProps {
  files: ProjectFile[];
  openFiles: string[];
  activeFile: string | null;
  onSelectFile: (path: string) => void;
  onCloseFile: (path: string) => void;
  onChangeContent: (path: string, content: string) => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  files,
  openFiles,
  activeFile,
  onSelectFile,
  onCloseFile,
  onChangeContent,
}) => {
  const [monacoInstance, setMonacoInstance] = useState<typeof MonacoNS | null>(null);
  const editorsRef = useRef<Map<string, MonacoNS.editor.IStandaloneCodeEditor>>(new Map());
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onChangeRef = useRef(onChangeContent);
  onChangeRef.current = onChangeContent;

  // Initialize Monaco once
  useEffect(() => {
    let cancelled = false;
    initMonaco()
      .then((monaco) => {
        if (!cancelled) setMonacoInstance(monaco);
      })
      .catch((error) => console.error("[CodeEditor] Monaco init failed:", error));
    return () => {
      cancelled = true;
    };
  }, []);

  // Dispose all editors on unmount
  useEffect(() => {
    return () => {
      editorsRef.current.forEach((editor) => editor.dispose());
      editorsRef.current.clear();
    };
  }, []);

  const activeFileData = files.find((f) => f.path === activeFile);

  // Create/activate the editor for the active file
  useEffect(() => {
    if (!monacoInstance || !containerRef.current || !activeFileData) return;

    let editor = editorsRef.current.get(activeFileData.path);

    if (!editor) {
      // Create model
      let model = monacoInstance.editor
        .getModels()
        .find((m) => m.uri.toString() === `file:///${activeFileData.path}`);

      if (!model) {
        model = monacoInstance.editor.createModel(
          activeFileData.content || "",
          activeFileData.language || "plaintext",
          monacoInstance.Uri.parse(`file:///${activeFileData.path}`)
        );
      }

      editor = monacoInstance.editor.create(containerRef.current, {
        model,
        theme: "flutterforge-dark",
        automaticLayout: true,
        minimap: { enabled: false },
        fontSize: 13,
        fontFamily: '"JetBrains Mono", "Fira Code", "Menlo", monospace',
        lineNumbers: "on",
        wordWrap: "on",
        tabSize: 2,
        insertSpaces: true,
        scrollBeyondLastLine: false,
        renderLineHighlight: "all",
        matchBrackets: "always",
        bracketPairColorization: { enabled: true },
        guides: { bracketPairs: true },
        smoothScrolling: true,
        cursorBlinking: "smooth",
        padding: { top: 12 },
      });

      const disposable = editor.onDidChangeModelContent(() => {
        if (model) {
          onChangeRef.current(activeFileData.path, model.getValue());
        }
      });
      (editor as any)._ffDisposable = disposable;

      editorsRef.current.set(activeFileData.path, editor);
    } else {
      // Re-attach existing editor into DOM
      const domNode = editor.getDomNode();
      if (domNode && domNode.parentElement !== containerRef.current) {
        containerRef.current.appendChild(domNode);
      }
      // Sync external content changes only when the model differs significantly
      const model = editor.getModel();
      if (model && activeFileData.content !== undefined && model.getValue() !== activeFileData.content) {
        const position = editor.getPosition();
        model.pushEditOperations(
          [],
          [{ range: model.getFullModelRange(), text: activeFileData.content }],
          () => null
        );
        if (position) editor.setPosition(position);
      }
    }

    editor.layout();
    editor.focus();

    return () => {
      const domNode = editor?.getDomNode();
      if (domNode && domNode.parentElement) {
        domNode.parentElement.removeChild(domNode);
      }
    };
  }, [monacoInstance, activeFileData]);

  const handleCloseTab = useCallback(
    (path: string, e: React.MouseEvent) => {
      e.stopPropagation();
      onCloseFile(path);

      const editor = editorsRef.current.get(path);
      if (editor) {
        const disposable = (editor as any)._ffDisposable;
        if (disposable) disposable.dispose();
        const model = editor.getModel();
        editor.dispose();
        model?.dispose();
        editorsRef.current.delete(path);
      }
    },
    [onCloseFile]
  );

  const openFileData = files.filter((f) => openFiles.includes(f.path));

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "#020d18",
        overflow: "hidden",
      }}
    >
      {/* Tabs Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: "36px",
          minHeight: "36px",
          background: "#041B2D",
          borderBottom: "1px solid rgba(66, 140, 212, 0.12)",
          padding: "0 8px",
          gap: "2px",
          overflowX: "auto",
          overflowY: "hidden",
        }}
      >
        {openFileData.map((file) => (
          <div
            key={file.path}
            onClick={() => onSelectFile(file.path)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "0 10px",
              height: "28px",
              background: activeFile === file.path ? "rgba(66, 140, 212, 0.12)" : "transparent",
              borderRadius: "6px",
              borderBottom: activeFile === file.path ? "2px solid #428CD4" : "2px solid transparent",
              cursor: "pointer",
              transition: "background 0.15s ease",
              flexShrink: 0,
            }}
          >
            <FileText size={13} color={activeFile === file.path ? "#428CD4" : "#64748b"} />
            <span
              style={{
                fontSize: "12px",
                fontWeight: activeFile === file.path ? 600 : 500,
                color: activeFile === file.path ? "#ffffff" : "#94a3b8",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "160px",
              }}
            >
              {file.path.split("/").pop()}
            </span>
            <button
              onClick={(e) => handleCloseTab(file.path, e)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "16px",
                height: "16px",
                borderRadius: "4px",
                background: "transparent",
                border: "none",
                color: "#64748b",
                cursor: "pointer",
              }}
            >
              <X size={11} />
            </button>
          </div>
        ))}

        {openFiles.length === 0 && (
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#475569",
              fontSize: "12px",
              padding: "0 16px",
            }}
          >
            No files open. Click a file in the tree to open it.
          </div>
        )}
      </div>

      {/* Editor Area */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          overflow: "hidden",
          background: "#011221",
          position: "relative",
        }}
      />
    </div>
  );
};