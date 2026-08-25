import { AgentTool } from "../toolRegistry.service";
import { execFileAsync, projectRoot, result } from "./_base";

export const flutterPubGetTool: AgentTool = {
  name: "flutterPubGet",
  description: "Resolve Flutter dependencies with flutter pub get.",
  async execute(input, context) {
    try {
      const cwd = projectRoot(String(input.projectId));

      const { stdout, stderr } = await execFileAsync(
        "flutter",
        ["pub", "get"],
        {
          cwd,
          signal: context.signal,
          timeout: 180_000,
          maxBuffer: 10 * 1024 * 1024,
        },
      );

      return result(true, { stdout, stderr });
    } catch (error) {
      return result(
        false,
        undefined,
        error instanceof Error ? error.message : String(error),
      );
    }
  },
};
