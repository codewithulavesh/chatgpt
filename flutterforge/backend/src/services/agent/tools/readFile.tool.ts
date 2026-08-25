import fs from "node:fs/promises";
import { AgentTool } from "../toolRegistry.service";
import { result, safeProjectPath } from "./_base";

export const readFileTool: AgentTool = {
  name: "readFile",
  description: "Read a UTF-8 project file safely.",
  async execute(input) {
    try {
      const projectId = String(input.projectId);
      const file = String(input.path);
      const fullPath = safeProjectPath(projectId, file);

      const stat = await fs.stat(fullPath);

      if (!stat.isFile()) {
        return result(false, undefined, "Target is not a file");
      }

      if (stat.size > 5 * 1024 * 1024) {
        return result(false, undefined, "File exceeds 5 MB limit");
      }

      const content = await fs.readFile(fullPath, "utf8");

      return result(true, {
        path: file,
        content,
        size: stat.size,
      });
    } catch (error) {
      return result(
        false,
        undefined,
        error instanceof Error ? error.message : String(error),
      );
    }
  },
};
