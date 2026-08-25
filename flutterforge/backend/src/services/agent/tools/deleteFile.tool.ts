import fs from "node:fs/promises";
import { AgentTool } from "../toolRegistry.service";
import { safeProjectPath, result } from "./_base";

export const deleteFileTool: AgentTool = {
  name: "deleteFile",
  description: "Delete a project file safely.",
  async execute(input) {
    try {
      const projectId = String(input.projectId);
      const file = String(input.path);

      if (
        file === "." ||
        file === "/" ||
        file === "pubspec.yaml" ||
        file === "lib"
      ) {
        return result(false, undefined, "Protected project path");
      }

      const fullPath = safeProjectPath(projectId, file);
      const stat = await fs.stat(fullPath);

      if (!stat.isFile()) {
        return result(false, undefined, "Only files can be deleted");
      }

      await fs.unlink(fullPath);

      return result(true, { path: file }, undefined, [file]);
    } catch (error) {
      return result(
        false,
        undefined,
        error instanceof Error ? error.message : String(error),
      );
    }
  },
};
