import { flutterService } from "./flutter.service";

export type BuildTarget = "web" | "apk" | "appbundle" | "ios";

export class BuildService {
  build(projectRoot: string, target: BuildTarget = "web", signal?: AbortSignal) {
    const args =
      target === "web"
        ? ["build", "web", "--release"]
        : target === "apk"
          ? ["build", "apk", "--release"]
          : target === "appbundle"
            ? ["build", "appbundle", "--release"]
            : ["build", "ios", "--release", "--no-codesign"];

    return flutterService.execute("flutter", args, {
      cwd: projectRoot,
      signal,
      timeoutMs: 900_000,
    });
  }
}

export const buildService = new BuildService();
