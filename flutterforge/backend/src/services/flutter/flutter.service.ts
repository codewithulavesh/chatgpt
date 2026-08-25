import { spawn } from "node:child_process";
import { AppError } from "../../utils/errors";

export interface FlutterCommandResult {
  command: string;
  args: string[];
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
}

export interface FlutterCommandOptions {
  cwd: string;
  timeoutMs?: number;
  signal?: AbortSignal;
  env?: NodeJS.ProcessEnv;
}

export class FlutterService {
  async execute(
    command: string,
    args: string[],
    options: FlutterCommandOptions,
  ): Promise<FlutterCommandResult> {
    const timeoutMs = options.timeoutMs ?? 300_000;
    const started = Date.now();

    return new Promise((resolve, reject) => {
      const child = spawn(command, args, {
        cwd: options.cwd,
        env: { ...process.env, ...options.env },
        shell: false,
        stdio: ["ignore", "pipe", "pipe"],
      });

      let stdout = "";
      let stderr = "";
      let settled = false;

      const finish = (fn: () => void) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        options.signal?.removeEventListener("abort", abort);
        fn();
      };

      const abort = () => {
        child.kill("SIGTERM");
        finish(() => reject(new AppError("PROCESS_ABORTED", "Flutter process aborted", 499)));
      };

      const timer = setTimeout(() => {
        child.kill("SIGTERM");
        setTimeout(() => child.kill("SIGKILL"), 3000).unref();
        finish(() =>
          reject(new AppError("PROCESS_TIMEOUT", `Flutter command exceeded ${timeoutMs}ms`, 504)),
        );
      }, timeoutMs);

      options.signal?.addEventListener("abort", abort, { once: true });

      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
        if (stdout.length > 10_000_000) child.kill("SIGTERM");
      });

      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
        if (stderr.length > 10_000_000) child.kill("SIGTERM");
      });

      child.on("error", (error: NodeJS.ErrnoException) => {
        finish(() =>
          reject(new AppError("PROCESS_START_FAILED", error.message, 500, { code: error.code })),
        );
      });

      child.on("close", (code) => {
        finish(() =>
          resolve({
            command,
            args,
            exitCode: code ?? -1,
            stdout,
            stderr,
            durationMs: Date.now() - started,
          }),
        );
      });
    });
  }

  async version(cwd: string) {
    return this.execute("flutter", ["--version", "--machine"], { cwd, timeoutMs: 30_000 });
  }
}

export const flutterService = new FlutterService();
