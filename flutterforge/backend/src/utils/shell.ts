import {
  spawn,
} from "node:child_process";

import {
  AppError,
} from "./errors.js";

export interface CommandResult {
  command: string;
  args: string[];
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
  timedOut: boolean;
}

export interface CommandOptions {
  cwd: string;
  timeoutMs?: number;
  env?: NodeJS.ProcessEnv;
  maxOutputBytes?: number;
}

export async function runCommand(
  command: string,
  args: string[],
  options: CommandOptions,
): Promise<CommandResult> {
  const startedAt =
    Date.now();

  const timeoutMs =
    options.timeoutMs ?? 120_000;

  const maxOutputBytes =
    options.maxOutputBytes ??
    5 * 1024 * 1024;

  return new Promise(
    (resolve, reject) => {
      const child = spawn(
        command,
        args,
        {
          cwd: options.cwd,
          env: {
            ...process.env,
            ...options.env,
          },
          shell: false,
          stdio: [
            "ignore",
            "pipe",
            "pipe",
          ],
        },
      );

      let stdout = "";
      let stderr = "";
      let timedOut = false;
      let settled = false;

      const appendOutput = (
        current: string,
        chunk: Buffer,
      ): string => {
        const next =
          current +
          chunk.toString("utf8");

        if (
          Buffer.byteLength(
            next,
            "utf8",
          ) > maxOutputBytes
        ) {
          try {
            child.kill("SIGKILL");
          } catch {
            // Ignore process termination errors.
          }

          throw new AppError(
            "Command output exceeded the configured limit",
            {
              statusCode: 413,
              code: "COMMAND_OUTPUT_LIMIT",
            },
          );
        }

        return next;
      };

      child.stdout.on(
        "data",
        (chunk: Buffer) => {
          try {
            stdout =
              appendOutput(
                stdout,
                chunk,
              );
          } catch (error) {
            if (!settled) {
              settled = true;
              reject(error);
            }
          }
        },
      );

      child.stderr.on(
        "data",
        (chunk: Buffer) => {
          try {
            stderr =
              appendOutput(
                stderr,
                chunk,
              );
          } catch (error) {
            if (!settled) {
              settled = true;
              reject(error);
            }
          }
        },
      );

      const timer =
        setTimeout(() => {
          timedOut = true;

          try {
            child.kill("SIGTERM");
          } catch {
            // Process may already be dead.
          }

          setTimeout(
            () => {
              if (!child.killed) {
                try {
                  child.kill(
                    "SIGKILL",
                  );
                } catch {
                  // Process may already be dead.
                }
              }
            },
            5000,
          ).unref();
        }, timeoutMs);

      child.once(
        "error",
        (error) => {
          clearTimeout(timer);

          if (settled) {
            return;
          }

          settled = true;

          reject(
            new AppError(
              "Failed to start command",
              {
                statusCode: 500,
                code: "COMMAND_START_FAILED",
                expose: false,
                cause: error,
              },
            ),
          );
        },
      );

      child.once(
        "close",
        (code) => {
          clearTimeout(timer);

          if (settled) {
            return;
          }

          settled = true;

          resolve({
            command,
            args,
            exitCode:
              code ??
              (timedOut
                ? 124
                : 1),
            stdout,
            stderr,
            durationMs:
              Date.now() -
              startedAt,
            timedOut,
          });
        },
      );
    },
  );
}
