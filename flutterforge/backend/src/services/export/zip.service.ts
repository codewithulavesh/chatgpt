import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

export class ZipService {
  async createZip(
    sourceDirectory: string,
    outputFile: string,
    includeBuildArtifacts = false,
  ): Promise<void> {
    await fsp.mkdir(path.dirname(outputFile), {
      recursive: true,
    });

    await fsp.rm(outputFile, {
      force: true,
    });

    const source = path.resolve(sourceDirectory);
    const output = path.resolve(outputFile);

    if (!includeBuildArtifacts) {
      await this.validateNoBuildArtifacts(source);
    }

    await new Promise<void>((resolve, reject) => {
      const process = spawn(
        "zip",
        [
          "-r",
          "-q",
          output,
          ".",
          "-x",
          ".git/*",
          ".dart_tool/*",
          "build/*",
          "node_modules/*",
        ],
        {
          cwd: source,
          stdio: ["ignore", "pipe", "pipe"],
        },
      );

      let stderr = "";

      process.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });

      process.once("error", reject);

      process.once("close", (code) => {
        if (code === 0) {
          resolve();
          return;
        }

        reject(
          new Error(
            `ZIP creation failed with exit code ${code}: ${stderr.slice(
              -4000,
            )}`,
          ),
        );
      });
    });

    const stat = await fsp.stat(output);

    if (!stat.isFile() || stat.size === 0) {
      throw new Error("Generated ZIP is invalid");
    }
  }

  private async validateNoBuildArtifacts(
    directory: string,
  ): Promise<void> {
    const forbidden = [
      "build",
      ".dart_tool",
      "node_modules",
    ];

    for (const name of forbidden) {
      const target = path.join(directory, name);

      try {
        const stat = await fsp.stat(target);

        if (stat.isDirectory()) {
          throw new Error(
            `Export contains forbidden build artifact: ${name}`,
          );
        }
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes("Export contains")
        ) {
          throw error;
        }
      }
    }
  }
}

export const zipService = new ZipService();
