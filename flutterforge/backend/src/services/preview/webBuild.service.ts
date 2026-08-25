import { spawn } from "node:child_process";
import { access, mkdir, rm } from "node:fs/promises";
import path from "node:path";

export interface WebBuildOptions {
  projectPath: string;
  outputPath?: string;
  timeoutMs?: number;
  flutterExecutable?: string;
}

export interface WebBuildResult {
  success: boolean;
  projectPath: string;
  outputPath: string;
  durationMs: number;
  stdout: string;
  stderr: string;
  exitCode: number | null;
}

export class WebBuildService {
  private readonly defaultTimeoutMs = 10 * 60 * 1000;

  async build(options: WebBuildOptions): Promise<WebBuildResult> {
    const startedAt = Date.now();
    const projectPath = path.resolve(options.projectPath);
    const outputPath = path.resolve(
      options.outputPath ?? path.join(projectPath, "build", "web"),
    );
    const flutter = options.flutterExecutable ?? "flutter";

    await this.assertFlutterProject(projectPath);

    await rm(outputPath, { recursive: true, force: true });

    const result = await this.run(
      flutter,
      ["build", "web", "--release", "--no-wasm-dry-run", "--output", outputPath],
      projectPath,
      options.timeoutMs ?? this.defaultTimeoutMs,
    );

    let success = result.exitCode === 0;
    if (success) {
      try {
        await access(path.join(outputPath, "index.html"));
      } catch {
        success = false;
        result.stderr += "\nFlutter build completed without index.html.";
      }
    }

    return {
      success,
      projectPath,
      outputPath,
      durationMs: Date.now() - startedAt,
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: result.exitCode,
    };
  }

  private async assertFlutterProject(projectPath: string): Promise<void> {
    await access(path.join(projectPath, "pubspec.yaml"));
    await mkdir(path.join(projectPath, "build"), { recursive: true });
  }

  private run(
    command: string,
    args: string[],
    cwd: string,
    timeoutMs: number,
  ): Promise<{
    stdout: string;
    stderr: string;
    exitCode: number | null;
  }> {
    return new Promise((resolve, reject) => {
      const child = spawn(command, args, {
        cwd,
        shell: false,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      });

      let stdout = "";
      let stderr = "";
      let settled = false;

      const finish = (value: {
        stdout: string;
        stderr: string;
        exitCode: number | null;
      }) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      };

      const timer = setTimeout(() => {
        if (settled) return;
        child.kill("SIGKILL");
        reject(new Error(`Flutter web build timed out after ${timeoutMs}ms.`));
      }, timeoutMs);

      child.stdout.on("data", (chunk: Buffer) => {
        stdout += chunk.toString();
      });

      child.stderr.on("data", (chunk: Buffer) => {
        stderr += chunk.toString();
      });

      child.on("error", (error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(error);
      });

      child.on("close", (code) => {
        finish({ stdout, stderr, exitCode: code });
      });
    });
  }
}

export const webBuildService = new WebBuildService();
