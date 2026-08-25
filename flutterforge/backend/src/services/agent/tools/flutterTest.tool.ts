import { AgentTool } from "../toolRegistry.service";
import { execFileAsync, projectRoot, result } from "./_base";

export const flutterTestTool: AgentTool = {
  name: "flutterTest",
  description: "Run Flutter tests.",
  async execute(input, context) {
    try {
      const cwd = projectRoot(String(input.projectId));

      const args = ["test"];

      if (input.testPath) {
        args.push(String(input.testPath));
      }

      const { stdout, stderr } = await execFileAsync(
        "flutter",
        args,
        {
          cwd,
          signal: context.signal,
          timeout: 300_000,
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
