import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { readdir } from "node:fs/promises";
import { AgentState } from "./state.service";

const execFileAsync = promisify(execFile);

export interface ValidationResult {
  valid: boolean;
  analyzerPassed: boolean;
  testsPassed: boolean;
  buildPassed: boolean;
  errors: string[];
  warnings: string[];
}

export class AgentValidator {
  private projectPath(projectId: string): string {
    return path.resolve(
      process.env.PROJECTS_ROOT ??
        path.resolve(process.cwd(), "../projects"),
      projectId,
    );
  }

  private async hasTestFiles(cwd: string): Promise<boolean> {
    try {
      const entries = await readdir(path.join(cwd, "test"), { recursive: true });
      return entries.some((entry) => String(entry).endsWith("_test.dart"));
    } catch {
      return false;
    }
  }

  private async flutter(
    args: string[],
    cwd: string,
    signal?: AbortSignal,
  ) {
    return execFileAsync("flutter", args, {
      cwd,
      signal,
      timeout: 180_000,
      maxBuffer: 10 * 1024 * 1024,
    });
  }

  async validate(
    state: AgentState,
    options: {
      tests?: boolean;
      build?: boolean;
      signal?: AbortSignal;
    } = {},
  ): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Analyzer findings are advisory: they must not block delivery.
    // Tests and the web build decide whether the project is usable.
    let testsPassed = true;
    let buildPassed = true;

    const cwd = this.projectPath(state.projectId);

    try {
      await this.flutter(["analyze", "--no-fatal-infos"], cwd, options.signal);
    } catch (error) {
      warnings.push(
        error instanceof Error ? error.message : String(error),
      );
    }

    if (options.tests) {
      const hasTests = await this.hasTestFiles(cwd);
      if (!hasTests) {
        // No tests authored — nothing to run, treat as passing.
        testsPassed = true;
      } else {
        try {
          await this.flutter(["test", "--no-pub"], cwd, options.signal);
          testsPassed = true;
        } catch (error) {
          testsPassed = false;
          errors.push(
            error instanceof Error ? error.message : String(error),
          );
        }
      }
    }

    if (options.build) {
      try {
        await this.flutter(
          ["build", "web", "--release", "--no-wasm-dry-run"],
          cwd,
          options.signal,
        );
        buildPassed = true;
      } catch (error) {
        buildPassed = false;
        errors.push(
          error instanceof Error ? error.message : String(error),
        );
      }
    }

    return {
      valid: testsPassed && buildPassed,
      analyzerPassed: warnings.length === 0,
      testsPassed,
      buildPassed,
      errors,
      warnings,
    };
  }
}
