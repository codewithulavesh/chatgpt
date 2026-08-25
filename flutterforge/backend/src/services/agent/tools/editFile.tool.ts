import fs from "node:fs/promises";
import { AgentTool } from "../toolRegistry.service";
import { safeProjectPath, result } from "./_base";

export const editFileTool: AgentTool = {
  name: "editFile",
  description: "Apply an exact replacement to an existing file.",
  async execute(input) {
    try {
      const projectId = String(input.projectId);
      const file = String(input.path);
      const oldText = String(input.oldText ?? "");
      const newText = String(input.newText ?? "");

      if (!oldText) {
        return result(false, undefined, "oldText is required");
      }

      const fullPath = safeProjectPath(projectId, file);
      const content = await fs.readFile(fullPath, "utf8");

      const occurrences = content.split(oldText).length - 1;

      if (occurrences === 0) {
        return result(false, undefined, "Target text was not found");
      }

      if (occurrences > 1 && input.replaceAll !== true) {
        return result(
          false,
          undefined,
          "Target text occurs multiple times; use replaceAll explicitly",
        );
      }

      const updated =
        input.replaceAll === true
          ? content.split(oldText).join(newText)
          : content.replace(oldText, newText);

      const temp = `${fullPath}.tmp-${process.pid}-${Date.now()}`;
      await fs.writeFile(temp, updated, "utf8");
      await fs.rename(temp, fullPath);

      return result(true, {
        path: file,
        replacements: input.replaceAll === true ? occurrences : 1,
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
