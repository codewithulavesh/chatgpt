import { spawn } from "node:child_process";
import { AgentTool } from "../toolRegistry.service";
import { projectRoot, result } from "./_base";

export const flutterRunTool: AgentTool = {
  name: "flutterRun",
  description: "Start Flutter on a selected device.",
  async execute(input, context) {
    const projectId = String(input.projectId);
    const device = input.device ? String(input.device) : "chrome";

    if (!/^[a-zA-Z0-9._:-]{1,100}$/.test(device)) {
      return result(false, undefined, "Invalid device identifier");
    }

    return new Promise(resolve => {
      const child = spawn(
        "flutter",
        ["run", "-d", device],
        {
          cwd: projectRoot(projectId),
          stdio: ["ignore", "pipe", "pipe"],
          signal: context.signal,
        },
      );

      let stdout = "";
      let stderr = "";

      const timer = setTimeout(() => {
        child.kill("SIGTERM");
      }, 30_000);

      child.stdout.on("data", chunk => {
        stdout += chunk.toString();

        if (stdout.length > 2_000_000) {
          child.kill("SIGTERM");
        }
      });

      child.stderr.on("data", chunk => {
        stderr += chunk.toString();

        if (stderr.length > 2_000_000) {
          child.kill("SIGTERM");
        }
      });

      child.once("error", error => {
        clearTimeout(timer);
        resolve(result(false, undefined, error.message));
      });

      child.once("close", code => {
        clearTimeout(timer);

        resolve(
          result(
            code === 0 || code === null,
            {
              device,
              code,
              stdout,
              stderr,
            },
            code !== 0 && code !== null
              ? `flutter run exited with code ${code}`
              : undefined,
          ),
        );
      });
    });
  },
};
