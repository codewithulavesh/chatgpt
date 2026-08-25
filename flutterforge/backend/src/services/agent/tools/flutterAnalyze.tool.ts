import { AgentTool } from "../toolRegistry.service";
import { execFileAsync, projectRoot, result } from "./_base";

export const flutterAnalyzeTool: AgentTool = {
  name: "flutterAnalyze",
  description: "Run Flutter static analysis.",
  async execute(input, context) {
    try {
      const cwd = projectRoot(String(input.projectId));

      const { stdout, stderr } = await execFileAsync(
        "flutter",
        ["analyze", "--no-fatal-infos"],
        {
          cwd,
          signal: context.signal,
          timeout: 180_000,
          maxBuffer: 20 * 1024 * 1024,
        },
      );

      return result(true, {
        passed: true,
        stdout,
        stderr,
      });
    } catch (error: any) {
      return result(false, {
        passed: false,
        stdout: error?.stdout ?? "",
        stderr: error?.stderr ?? "",
      }, error?.message ?? String(error));
    }
  },
};
