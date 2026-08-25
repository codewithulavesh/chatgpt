import fs from "node:fs/promises";
import path from "node:path";

export interface ArchitectureContext {
  structure: string[];
  conventions: string[];
  entryPoint: string | null;
  stateManagement: string | null;
  routing: string | null;
}

export class ArchitectureContextService {
  async analyze(
    projectRoot: string,
  ): Promise<ArchitectureContext> {
    const files = await this.collectFiles(projectRoot);

    const normalized = files.map((file) =>
      file.replaceAll("\\", "/"),
    );

    const stateManagement =
      this.detectStateManagement(normalized);

    const routing =
      this.detectRouting(normalized);

    return {
      structure: normalized.slice(0, 500),
      conventions: this.detectConventions(normalized),
      entryPoint:
        normalized.find((file) =>
          /(^|\/)main\.dart$/.test(file),
        ) ?? null,
      stateManagement,
      routing,
    };
  }

  private async collectFiles(
    root: string,
    current = root,
    output: string[] = [],
  ): Promise<string[]> {
    const entries = await fs.readdir(current, {
      withFileTypes: true,
    });

    for (const entry of entries) {
      if (
        entry.name.startsWith(".") ||
        entry.name === "build" ||
        entry.name === ".dart_tool"
      ) {
        continue;
      }

      const absolute = path.join(
        current,
        entry.name,
      );

      if (entry.isDirectory()) {
        await this.collectFiles(
          root,
          absolute,
          output,
        );
      } else {
        output.push(
          path.relative(root, absolute),
        );
      }

      if (output.length >= 500) {
        break;
      }
    }

    return output;
  }

  private detectStateManagement(
    files: string[],
  ): string | null {
    const joined = files.join("\n").toLowerCase();

    if (joined.includes("riverpod")) return "riverpod";
    if (joined.includes("flutter_bloc")) return "bloc";
    if (joined.includes("provider")) return "provider";
    if (joined.includes("getx")) return "getx";
    if (joined.includes("mobx")) return "mobx";

    return null;
  }

  private detectRouting(
    files: string[],
  ): string | null {
    const joined = files.join("\n").toLowerCase();

    if (joined.includes("go_router")) return "go_router";
    if (joined.includes("auto_route")) return "auto_route";
    if (joined.includes("getx")) return "getx";
    if (joined.includes("routes.dart")) return "material-routes";

    return null;
  }

  private detectConventions(
    files: string[],
  ): string[] {
    const conventions: string[] = [];

    if (files.some((f) => f.includes("features/"))) {
      conventions.push("feature-first");
    }

    if (files.some((f) => f.includes("presentation/"))) {
      conventions.push("presentation-layer");
    }

    if (files.some((f) => f.includes("domain/"))) {
      conventions.push("domain-layer");
    }

    if (files.some((f) => f.includes("data/"))) {
      conventions.push("data-layer");
    }

    if (files.some((f) => f.includes("repository"))) {
      conventions.push("repository-pattern");
    }

    return conventions;
  }
}
