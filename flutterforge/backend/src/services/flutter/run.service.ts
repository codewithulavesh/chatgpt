import { flutterService } from "./flutter.service";

export class RunService {
  run(projectRoot: string, deviceId?: string, signal?: AbortSignal) {
    const args = ["run", "--machine"];
    if (deviceId) args.push("-d", deviceId);

    return flutterService.execute("flutter", args, {
      cwd: projectRoot,
      signal,
      timeoutMs: 120_000,
    });
  }
}

export const runService = new RunService();
