import { execFileAsync, projectRoot, result } from "./_base";
import { AgentTool } from "../toolRegistry.service";

export const getBuildErrorsTool: AgentTool = {
  name: "getBuildErrors",
  description: "Collect Flutter analyzer and build diagnostics.",
  async execute(input, context) {
    const cwd = projectRoot(String(input.projectId));
    const diagnostics: Record<string, unknown> = {};

    try {
      const analyze = await execFileAsync(
        "flutter",
        ["analyze", "--no-fatal-infos"],
        {
          cwd,
          signal: context.signal,
          timeout: 180_000,
          maxBuffer: 20 * 1024 * 1024,
        },
      );

      diagnostics.analyze = {
        success: true,
        stdout: analyze.stdout,
        stderr: analyze.stderr,
      };
    } catch (error: any) {
      diagnostics.analyze = {
        success: false,
        stdout: error?.stdout ?? "",
        stderr: error?.stderr ?? "",
      };
    }

    return result(true, diagnostics);
  },
};
