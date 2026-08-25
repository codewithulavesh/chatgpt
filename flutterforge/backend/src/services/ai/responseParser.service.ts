export interface ParsedFileChange {
  path: string;
  operation: "create" | "update" | "delete";
  content?: string;
}

export interface ParsedPlan {
  summary: string;
  architecture: string;
  dependencies: string[];
  steps: Array<{
    id: string;
    action: string;
    path: string | null;
    description: string;
    dependsOn: string[];
    input: Record<string, unknown>;
    critical: boolean;
  }>;
  validation: string[];
  risks: string[];
}

export interface ParsedGeneration {
  files: ParsedFileChange[];
  commands: string[];
  notes: string[];
}

export interface ParsedRepair {
  diagnosis: string;
  files: ParsedFileChange[];
  validationCommands: string[];
}

export interface ParsedAnalysisIssue {
  severity: "critical" | "high" | "medium" | "low";
  path: string | null;
  message: string;
  recommendation: string;
}

export interface ParsedAnalysis {
  summary: string;
  issues: ParsedAnalysisIssue[];
  score: number;
}

export class AIResponseParser {
  parseJson<T>(response: string): T {
    const cleaned = this.extractJson(response);

    try {
      return JSON.parse(cleaned) as T;
    } catch (error) {
      throw new Error(
        `AI response contains invalid JSON: ${
          error instanceof Error ? error.message : "unknown error"
        }`,
      );
    }
  }

  parsePlan(response: string): ParsedPlan {
    const value = this.parseJson<unknown>(response);

    if (!this.isRecord(value)) {
      throw new Error("Invalid AI plan: expected object");
    }

    const steps = Array.isArray(value.steps)
      ? value.steps
      : [];

    return {
      summary: typeof value.summary === "string" ? value.summary : "Engineering Plan",
      architecture: typeof value.architecture === "string" ? value.architecture : "Clean Architecture",
      dependencies: this.stringArray(
        value.dependencies,
        "dependencies",
      ),
      steps: steps.map((step, index) => {
        if (!this.isRecord(step)) {
          throw new Error(`Invalid plan step at index ${index}`);
        }

        return {
          id: typeof step.id === "string" ? step.id : `step-${index + 1}`,
          action: typeof step.action === "string" ? step.action : "create",
          path:
            step.path === null || step.path === undefined
              ? null
              : String(step.path),
          description: typeof step.description === "string" ? step.description : `Step ${index + 1}`,
          dependsOn: this.stringArray(
            step.dependsOn,
            `steps[${index}].dependsOn`,
          ),
          input: this.isRecord(step.input) ? (step.input as Record<string, unknown>) : {},
          critical: step.critical !== false,
        };
      }),
      validation: this.stringArray(
        value.validation,
        "validation",
      ),
      risks: this.stringArray(value.risks, "risks"),
    };
  }

  parseGeneration(response: string): ParsedGeneration {
    try {
      const value = this.parseJson<unknown>(response);

      if (this.isRecord(value)) {
        const rawFiles = Array.isArray(value.files)
          ? value.files
          : [];

        const files = rawFiles.map((file, index) =>
          this.parseFileChange(file, index),
        );

        return {
          files,
          commands: this.stringArray(
            value.commands,
            "commands",
          ),
          notes: this.stringArray(value.notes, "notes"),
        };
      }
    } catch {
      // Fallback: extract code blocks formatted as ```dart:lib/main.dart or ```yaml:pubspec.yaml
      const codeBlockRegex =
        /```(?:([a-zA-Z0-9_\-]+):)?([a-zA-Z0-9_\-\.\/]+\.[a-zA-Z0-9]+)?\s*\n([\s\S]*?)```/g;
      const files: ParsedFileChange[] = [];
      let match: RegExpExecArray | null;

      while ((match = codeBlockRegex.exec(response)) !== null) {
        const potentialPath = match[2] || (match[1]?.includes("/") ? match[1] : undefined);
        if (potentialPath) {
          files.push({
            path: potentialPath.trim(),
            operation: "create",
            content: match[3].trim(),
          });
        }
      }

      if (files.length > 0) {
        return {
          files,
          commands: ["flutter pub get"],
          notes: [],
        };
      }

      // Last resort: salvage complete file entries from broken/truncated JSON.
      const salvaged = this.salvageFiles(response);
      if (salvaged.length > 0) {
        return {
          files: salvaged,
          commands: ["flutter pub get"],
          notes: [`Recovered ${salvaged.length} file(s) from a truncated AI response.`],
        };
      }
    }

    throw new Error("Could not parse generation response from AI");
  }

  /**
   * Extracts {"path": "...", "content": "..."} pairs from malformed or
   * truncated model output. Only fully-terminated string values are kept,
   * so a response cut off mid-file simply yields fewer files.
   */
  private salvageFiles(response: string): ParsedFileChange[] {
    const files: ParsedFileChange[] = [];
    const seen = new Set<string>();

    const pathRegex = /"(?:path|Path)"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
    const contentKeyRegex = /"(?:content|Content)"\s*:\s*"/;

    let match: RegExpExecArray | null;
    while ((match = pathRegex.exec(response)) !== null) {
      let filePath = match[1];
      try {
        filePath = JSON.parse(`"${filePath}"`) as string;
      } catch {
        // keep raw
      }
      if (
        !filePath ||
        filePath.startsWith("/") ||
        filePath.includes("..") ||
        seen.has(filePath)
      ) {
        continue;
      }

      const rest = response.slice(match.index + match[0].length);
      const contentMatch = contentKeyRegex.exec(rest);
      if (!contentMatch) continue;

      const contentStart = contentMatch.index + contentMatch[0].length;
      const end = this.findJsonStringEnd(rest, contentStart);
      if (end === -1) continue; // truncated content — skip this file

      let content: string;
      try {
        content = JSON.parse(`"${rest.slice(contentStart, end)}"`) as string;
      } catch {
        continue;
      }

      seen.add(filePath);
      files.push({ path: filePath, operation: "create", content });
      pathRegex.lastIndex = match.index + match[0].length + end;
    }

    return files;
  }

  /** Returns index of closing quote for a JSON string starting at `start`, or -1. */
  private findJsonStringEnd(s: string, start: number): number {
    let i = start;
    while (i < s.length) {
      const c = s[i];
      if (c === "\\") {
        i += 2;
        continue;
      }
      if (c === '"') return i;
      i += 1;
    }
    return -1;
  }

  parseRepair(response: string): ParsedRepair {
    const value = this.parseJson<unknown>(response);

    if (!this.isRecord(value)) {
      throw new Error("Invalid repair response");
    }

    const rawFiles = Array.isArray(value.files)
      ? value.files
      : [];

    return {
      diagnosis: this.requiredString(
        value.diagnosis,
        "diagnosis",
      ),
      files: rawFiles.map((file, index) =>
        this.parseFileChange(file, index),
      ),
      validationCommands: this.stringArray(
        value.validationCommands,
        "validationCommands",
      ),
    };
  }

  parseAnalysis(response: string): ParsedAnalysis {
    const value = this.parseJson<unknown>(response);

    if (!this.isRecord(value)) {
      throw new Error("Invalid analysis response");
    }

    const rawIssues = Array.isArray(value.issues)
      ? value.issues
      : [];

    return {
      summary: this.requiredString(
        value.summary,
        "summary",
      ),
      issues: rawIssues.map((issue, index) => {
        if (!this.isRecord(issue)) {
          throw new Error(`Invalid issue at index ${index}`);
        }

        const severity = this.requiredString(
          issue.severity,
          `issues[${index}].severity`,
        );

        if (
          severity !== "critical" &&
          severity !== "high" &&
          severity !== "medium" &&
          severity !== "low"
        ) {
          throw new Error(
            `Invalid issue severity: ${severity}`,
          );
        }

        return {
          severity,
          path:
            issue.path === null
              ? null
              : this.optionalString(
                  issue.path,
                  `issues[${index}].path`,
                ),
          message: this.requiredString(
            issue.message,
            `issues[${index}].message`,
          ),
          recommendation: this.requiredString(
            issue.recommendation,
            `issues[${index}].recommendation`,
          ),
        };
      }),
      score: this.numberInRange(
        value.score,
        0,
        100,
        "score",
      ),
    };
  }

  private parseFileChange(
    value: unknown,
    index: number,
  ): ParsedFileChange {
    if (!this.isRecord(value)) {
      throw new Error(`Invalid file change at index ${index}`);
    }

    const operation = this.requiredString(
      value.operation,
      `files[${index}].operation`,
    );

    if (
      operation !== "create" &&
      operation !== "update" &&
      operation !== "delete"
    ) {
      throw new Error(
        `Invalid file operation: ${operation}`,
      );
    }

    const path = this.requiredString(
      value.path,
      `files[${index}].path`,
    );

    if (!this.isSafeRelativePath(path)) {
      throw new Error(`Unsafe file path returned by AI: ${path}`);
    }

    if (
      operation !== "delete" &&
      typeof value.content !== "string"
    ) {
      throw new Error(
        `Missing content for ${operation} operation: ${path}`,
      );
    }

    return {
      path,
      operation,
      ...(operation !== "delete"
        ? { content: value.content as string }
        : {}),
    };
  }

  private extractJson(value: string): string {
    const trimmed = value.trim();

    if (this.isJson(trimmed)) {
      return trimmed;
    }

    // Check code blocks ```json ... ```
    const codeBlockMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (codeBlockMatch) {
      const blockContent = codeBlockMatch[1].trim();
      if (this.isJson(blockContent)) {
        return blockContent;
      }
    }

    const withoutFence = trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    if (this.isJson(withoutFence)) {
      return withoutFence;
    }

    const objectStart = withoutFence.indexOf("{");
    const objectEnd = withoutFence.lastIndexOf("}");

    if (objectStart !== -1 && objectEnd > objectStart) {
      const candidate = withoutFence.slice(
        objectStart,
        objectEnd + 1,
      );

      if (this.isJson(candidate)) {
        return candidate;
      }

      // Sanitize trailing commas and escaped quotes
      const cleaned = candidate
        .replace(/,\s*([}\]])/g, "$1")
        .replace(/\\'/g, "'");

      if (this.isJson(cleaned)) {
        return cleaned;
      }
    }

    throw new Error("No valid JSON object found in AI response");
  }

  private isJson(value: string): boolean {
    try {
      JSON.parse(value);
      return true;
    } catch {
      return false;
    }
  }

  private isRecord(
    value: unknown,
  ): value is Record<string, unknown> {
    return (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value)
    );
  }

  private requiredString(
    value: unknown,
    field: string,
  ): string {
    if (typeof value !== "string" || !value.trim()) {
      throw new Error(`Missing or invalid ${field}`);
    }

    return value;
  }

  private optionalString(
    value: unknown,
    field: string,
  ): string {
    if (typeof value !== "string") {
      throw new Error(`Invalid ${field}`);
    }

    return value;
  }

  private record(
    value: unknown,
    field: string,
  ): Record<string, unknown> {
    if (!this.isRecord(value)) {
      throw new Error(`Invalid object: ${field}`);
    }

    return value;
  }

  private stringArray(
    value: unknown,
    field: string,
  ): string[] {
    if (value === undefined) {
      return [];
    }

    if (
      !Array.isArray(value) ||
      value.some((item) => typeof item !== "string")
    ) {
      throw new Error(`Invalid string array: ${field}`);
    }

    return value;
  }

  private numberInRange(
    value: unknown,
    min: number,
    max: number,
    field: string,
  ): number {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < min ||
      value > max
    ) {
      throw new Error(`Invalid ${field}`);
    }

    return value;
  }

  private isSafeRelativePath(path: string): boolean {
    if (!path || path.startsWith("/")) {
      return false;
    }

    if (path.includes("\0")) {
      return false;
    }

    const normalized = path.replaceAll("\\", "/");

    return !normalized
      .split("/")
      .some((segment) => segment === "..");
  }
}
