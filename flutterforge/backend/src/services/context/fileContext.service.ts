import fs from "node:fs/promises";
import path from "node:path";

export interface FileContext {
  path: string;
  content: string;
  language: string;
  size: number;
}

const MAX_FILE_SIZE = 150_000;

export class FileContextService {
  async loadFile(
    projectRoot: string,
    relativePath: string,
  ): Promise<FileContext> {
    const absolutePath = this.resolveSafe(
      projectRoot,
      relativePath,
    );

    const stat = await fs.stat(absolutePath);

    if (!stat.isFile()) {
      throw new Error(`Path is not a file: ${relativePath}`);
    }

    if (stat.size > MAX_FILE_SIZE) {
      throw new Error(
        `File exceeds context limit: ${relativePath}`,
      );
    }

    const content = await fs.readFile(
      absolutePath,
      "utf8",
    );

    return {
      path: relativePath,
      content,
      language: this.detectLanguage(relativePath),
      size: stat.size,
    };
  }

  async loadFiles(
    projectRoot: string,
    paths: string[],
  ): Promise<FileContext[]> {
    const uniquePaths = [...new Set(paths)];
    const files: FileContext[] = [];

    for (const relativePath of uniquePaths) {
      try {
        files.push(
          await this.loadFile(projectRoot, relativePath),
        );
      } catch {
        // Missing files are intentionally skipped because
        // planning can create new files.
      }
    }

    return files;
  }

  async collectFlutterFiles(
    projectRoot: string,
    maxFiles = 100,
  ): Promise<FileContext[]> {
    const results: string[] = [];

    await this.walk(
      projectRoot,
      projectRoot,
      results,
      maxFiles,
    );

    return this.loadFiles(projectRoot, results);
  }

  private async walk(
    root: string,
    current: string,
    output: string[],
    maxFiles: number,
  ): Promise<void> {
    if (output.length >= maxFiles) {
      return;
    }

    const entries = await fs.readdir(current, {
      withFileTypes: true,
    });

    for (const entry of entries) {
      if (output.length >= maxFiles) {
        return;
      }

      if (
        entry.name.startsWith(".") ||
        entry.name === "build" ||
        entry.name === ".dart_tool" ||
        entry.name === "node_modules"
      ) {
        continue;
      }

      const absolute = path.join(current, entry.name);

      if (entry.isDirectory()) {
        await this.walk(
          root,
          absolute,
          output,
          maxFiles,
        );
        continue;
      }

      if (
        entry.isFile() &&
        (
          entry.name.endsWith(".dart") ||
          entry.name === "pubspec.yaml" ||
          entry.name === "analysis_options.yaml"
        )
      ) {
        output.push(
          path.relative(root, absolute),
        );
      }
    }
  }

  private resolveSafe(
    root: string,
    relativePath: string,
  ): string {
    if (!relativePath || path.isAbsolute(relativePath)) {
      throw new Error("Invalid relative file path");
    }

    const resolvedRoot = path.resolve(root);
    const resolvedPath = path.resolve(
      resolvedRoot,
      relativePath,
    );

    if (
      resolvedPath !== resolvedRoot &&
      !resolvedPath.startsWith(`${resolvedRoot}${path.sep}`)
    ) {
      throw new Error("Path traversal detected");
    }

    return resolvedPath;
  }

  private detectLanguage(filePath: string): string {
    const extension = path.extname(filePath).toLowerCase();

    switch (extension) {
      case ".dart":
        return "dart";
      case ".yaml":
      case ".yml":
        return "yaml";
      case ".json":
        return "json";
      case ".md":
        return "markdown";
      case ".ts":
        return "typescript";
      case ".tsx":
        return "typescriptreact";
      default:
        return "text";
    }
  }
}
