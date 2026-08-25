import fs from "node:fs/promises";
import { AgentTool } from "../toolRegistry.service";
import { safeProjectPath, result } from "./_base";

export const createDirectoryTool: AgentTool = {
  name: "createDirectory",
  description: "Create a project directory recursively.",
  async execute(input) {
    try {
      const projectId = String(input.projectId);
      const directory = String(input.path);

      const fullPath = safeProjectPath(projectId, directory);
      await fs.mkdir(fullPath, { recursive: true });

      return result(true, { path: directory });
    } catch (error) {
      return result(
        false,
        undefined,
        error instanceof Error ? error.message : String(error),
      );
    }
  },
};
