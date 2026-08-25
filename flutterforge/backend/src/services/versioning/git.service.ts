import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";

interface CommandResult {
  stdout: string;
  stderr: string;
  code: number;
}

function runGit(
  cwd: string,
  args: string[],
  timeoutMs = 30000,
): Promise<CommandResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      "git",
      args,
      {
        cwd,
        shell: false,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );

    let stdout = "";
    let stderr = "";

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(
        new Error(
          `Git command timed out: git ${args.join(" ")}`,
        ),
      );
    }, timeoutMs);

    child.stdout.on(
      "data",
      (chunk: Buffer) => {
        stdout += chunk.toString();
      },
    );

    child.stderr.on(
      "data",
      (chunk: Buffer) => {
        stderr += chunk.toString();
      },
    );

    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });

    child.on("close", (code) => {
      clearTimeout(timer);

      resolve({
        stdout,
        stderr,
        code: code ?? -1,
      });
    });
  });
}

class GitService {
  async isRepository(
    projectPath: string,
  ): Promise<boolean> {
    try {
      const stat =
        await fs.stat(projectPath);

      if (!stat.isDirectory()) {
        return false;
      }

      const result = await runGit(
        projectPath,
        ["rev-parse", "--is-inside-work-tree"],
      );

      return (
        result.code === 0 &&
        result.stdout.trim() === "true"
      );
    } catch {
      return false;
    }
  }

  async initialize(
    projectPath: string,
  ): Promise<void> {
    const result = await runGit(
      projectPath,
      ["init"],
    );

    if (result.code !== 0) {
      throw new Error(
        `Git initialization failed: ${result.stderr}`,
      );
    }
  }

  async status(
    projectPath: string,
  ): Promise<string> {
    const result = await runGit(
      projectPath,
      ["status", "--short"],
    );

    if (result.code !== 0) {
      throw new Error(
        `Git status failed: ${result.stderr}`,
      );
    }

    return result.stdout;
  }

  async commit(
    projectPath: string,
    message: string,
  ): Promise<string> {
    if (!(await this.isRepository(projectPath))) {
      await this.initialize(projectPath);
    }

    const safeMessage =
      message.trim().slice(0, 200) ||
      "FlutterForge checkpoint";

    const addResult = await runGit(
      projectPath,
      ["add", "--all"],
    );

    if (addResult.code !== 0) {
      throw new Error(
        `Git add failed: ${addResult.stderr}`,
      );
    }

    const status = await this.status(
      projectPath,
    );

    if (!status.trim()) {
      const head = await runGit(
        projectPath,
        ["rev-parse", "HEAD"],
      );

      if (head.code !== 0) {
        throw new Error(
          "Repository contains no commit",
        );
      }

      return head.stdout.trim();
    }

    const commitResult = await runGit(
      projectPath,
      [
        "-c",
        "user.name=FlutterForge",
        "-c",
        "user.email=bot@flutterforge.local",
        "commit",
        "-m",
        safeMessage,
      ],
    );

    if (commitResult.code !== 0) {
      throw new Error(
        `Git commit failed: ${commitResult.stderr}`,
      );
    }

    const hash = await runGit(
      projectPath,
      ["rev-parse", "HEAD"],
    );

    if (hash.code !== 0) {
      throw new Error(
        `Unable to read commit hash: ${hash.stderr}`,
      );
    }

    return hash.stdout.trim();
  }

  async diff(
    projectPath: string,
    commit?: string,
  ): Promise<string> {
    const args = commit
      ? ["diff", `${commit}^`, commit]
      : ["diff"];

    const result = await runGit(
      projectPath,
      args,
    );

    if (result.code !== 0) {
      throw new Error(
        `Git diff failed: ${result.stderr}`,
      );
    }

    return result.stdout;
  }

  async checkout(
    projectPath: string,
    commit: string,
  ): Promise<void> {
    if (!/^[a-f0-9]{7,64}$/i.test(commit)) {
      throw new Error(
        "Invalid Git commit identifier",
      );
    }

    const result = await runGit(
      projectPath,
      ["checkout", "--", "."],
    );

    if (result.code !== 0) {
      throw new Error(
        `Git checkout failed: ${result.stderr}`,
      );
    }

    const reset = await runGit(
      projectPath,
      ["reset", "--hard", commit],
    );

    if (reset.code !== 0) {
      throw new Error(
        `Git reset failed: ${reset.stderr}`,
      );
    }
  }
}

export const gitService =
  new GitService();
