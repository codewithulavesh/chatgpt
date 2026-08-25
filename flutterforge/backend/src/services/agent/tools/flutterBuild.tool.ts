import { AgentTool } from "../toolRegistry.service";
import { execFileAsync, projectRoot, result } from "./_base";

export const flutterBuildTool: AgentTool = {
  name: "flutterBuild",
  description: "Build the Flutter project for a supported target.",
  async execute(input, context) {
    try {
      const target = String(input.target ?? "web");

      const allowed = new Set([
        "web",
        "apk",
        "appbundle",
        "ios",
        "macos",
        "windows",
        "linux",
      ]);

      if (!allowed.has(target)) {
        return result(false, undefined, `Unsupported Flutter build target: ${target}`);
      }

      const args = ["build", target];

      if (target === "web") {
        // Newer Flutter SDKs run a wasm dry-run by default which fails in
        // sandboxed environments — disable it explicitly.
        args.push("--no-wasm-dry-run");
      }

      if (input.release !== false) {
        args.push("--release");
      }

      const { stdout, stderr } = await execFileAsync(
        "flutter",
        args,
        {
          cwd: projectRoot(String(input.projectId)),
          signal: context.signal,
          timeout: 600_000,
          maxBuffer: 30 * 1024 * 1024,
        },
      );

      return result(true, {
        target,
        stdout,
        stderr,
      });
    } catch (error: any) {
      return result(false, {
        stdout: error?.stdout ?? "",
        stderr: error?.stderr ?? "",
      }, error?.message ?? String(error));
    }
  },
};
