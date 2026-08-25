import { AgentTool } from "../toolRegistry.service";
import { execFileAsync, projectRoot, result } from "./_base";

export const flutterDevicesTool: AgentTool = {
  name: "flutterDevices",
  description: "List available Flutter devices.",
  async execute(input, context) {
    try {
      const { stdout, stderr } = await execFileAsync(
        "flutter",
        ["devices", "--machine"],
        {
          cwd: projectRoot(String(input.projectId)),
          signal: context.signal,
          timeout: 60_000,
          maxBuffer: 10 * 1024 * 1024,
        },
      );

      let devices: unknown = [];

      try {
        devices = JSON.parse(stdout);
      } catch {
        return result(true, { devices: [], stdout, stderr });
      }

      return result(true, {
        devices,
        stderr,
      });
    } catch (error: any) {
      return result(false, undefined, error?.message ?? String(error));
    }
  },
};
