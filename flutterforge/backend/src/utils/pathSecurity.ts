import path from "node:path";

import {
  BLOCKED_ROOT_ENTRIES,
  PROJECT_ID_REGEX,
} from "../config/constants.js";

import { badRequest } from "./errors.js";

function normalizeRelativePath(
  input: string,
): string {
  if (
    typeof input !== "string" ||
    input.length === 0 ||
    input.length > 4096
  ) {
    throw badRequest(
      "Invalid project-relative path",
    );
  }

  const normalized =
    path.posix.normalize(
      input.replaceAll("\\", "/"),
    );

  if (
    normalized === "." ||
    normalized.startsWith("/") ||
    normalized === ".." ||
    normalized.startsWith("../") ||
    normalized.includes("/../")
  ) {
    throw badRequest(
      "Path traversal is not allowed",
    );
  }

  return normalized;
}

export function secureProjectPath(
  projectRoot: string,
  relativePath: string,
): string {
  const normalized =
    normalizeRelativePath(relativePath);

  const first =
    normalized.split("/")[0];

  if (
    first &&
    BLOCKED_ROOT_ENTRIES.has(first)
  ) {
    throw badRequest(
      "Access to protected project paths is not allowed",
    );
  }

  const root =
    path.resolve(projectRoot);

  const target =
    path.resolve(
      root,
      normalized,
    );

  if (
    target !== root &&
    !target.startsWith(
      `${root}${path.sep}`,
    )
  ) {
    throw badRequest(
      "Path escapes project root",
    );
  }

  return target;
}

export function validateProjectId(
  projectId: string,
): string {
  if (
    !PROJECT_ID_REGEX.test(
      projectId,
    )
  ) {
    throw badRequest(
      "Invalid project ID",
    );
  }

  return projectId;
}
