import fs from "node:fs/promises";
import { AgentTool } from "../toolRegistry.service";
import { safeProjectPath, result } from "./_base";

export const writeFileTool: AgentTool = {
  name: "writeFile",
  description: "Create or replace a project file atomically.",
  async execute(input) {
    try {
      const projectId = String(input.projectId);
      const file = String(input.path);
      const content = String(input.content ?? "");

      if (Buffer.byteLength(content, "utf8") > 10 * 1024 * 1024) {
        return result(false, undefined, "File exceeds 10 MB limit");
      }

      const fullPath = safeProjectPath(projectId, file);

      await fs.mkdir(
        fullPath.substring(0, fullPath.lastIndexOf("/")),
        { recursive: true },
      );

      const temp = `${fullPath}.tmp-${process.pid}-${Date.now()}`;

      await fs.writeFile(temp, content, {
        encoding: "utf8",
        mode: 0o600,
      });

      await fs.rename(temp, fullPath);

      return result(true, {
        path: file,
        bytes: Buffer.byteLength(content, "utf8"),
      }, undefined, [file]);
    } catch (error) {
      return result(
        false,
        undefined,
        error instanceof Error ? error.message : String(error),
      );
    }
  },
};