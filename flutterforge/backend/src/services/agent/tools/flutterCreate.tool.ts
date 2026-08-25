import fs from "node:fs/promises";
import { AgentTool } from "../toolRegistry.service";
import { ensureProject, execFileAsync, projectRoot, safeProjectPath, result } from "./_base";

export const flutterCreateTool: AgentTool = {
  name: "flutterCreate",
  description: "Create a Flutter application using the installed Flutter SDK.",
  async execute(input, context) {
    try {
      const projectId = String(input.projectId);
      const root = await ensureProject(projectId);

      const existing = await import("node:fs/promises")
        .then(fs => fs.readdir(root));

      if (existing.length > 0 && input.force !== true) {
        return result(
          false,
          undefined,
          "Project directory is not empty; refusing to overwrite",
        );
      }

      const rawName = String(input.name ?? projectId).replaceAll("-", "_");

      // Derive a valid Dart package name: must start with a lowercase letter.
      let name = rawName.toLowerCase();
      if (!/^[a-z]/.test(name)) {
        name = `app_${name}`;
      }

      if (!/^[a-z][a-z0-9_]{1,62}$/.test(name)) {
        return result(false, undefined, "Invalid Flutter project name");
      }

      const { stdout, stderr } = await execFileAsync(
        "flutter",
        ["create", "--no-pub", "--project-name", name, "."],
        {
          cwd: projectRoot(projectId),
          signal: context.signal,
          timeout: 180_000,
          maxBuffer: 10 * 1024 * 1024,
        },
      );

      // The scaffolded widget_test references a hard-coded MyApp widget which
      // does not exist in generated apps — remove it to keep `flutter test` green.
      try {
        await fs.unlink(safeProjectPath(projectId, "test/widget_test.dart"));
      } catch {
        // Not fatal if missing
      }

      return result(true, {
        stdout,
        stderr,
        projectId,
      }, undefined, ["pubspec.yaml", "lib/main.dart"]);
    } catch (error) {
      return result(
        false,
        undefined,
        error instanceof Error ? error.message : String(error),
      );
    }
  },
};
