import {
  access,
  mkdir,
  readFile,
  stat,
  writeFile,
  rm,
} from "node:fs/promises";
import path from "node:path";

import { env } from "../config/env.js";
import { badRequest } from "./errors.js";

export async function ensureDirectory(
  directory: string,
): Promise<void> {
  await mkdir(directory, {
    recursive: true,
  });
}

export async function exists(
  target: string,
): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

export async function readTextFile(
  filePath: string,
): Promise<string> {
  const information = await stat(filePath);

  if (
    information.size >
    env.MAX_FILE_SIZE_BYTES
  ) {
    throw badRequest(
      "File exceeds configured size limit",
    );
  }

  return readFile(filePath, "utf8");
}

export async function writeTextFile(
  filePath: string,
  content: string,
): Promise<void> {
  const size = Buffer.byteLength(
    content,
    "utf8",
  );

  if (size > env.MAX_FILE_SIZE_BYTES) {
    throw badRequest(
      "File exceeds configured size limit",
    );
  }

  await ensureDirectory(
    path.dirname(filePath),
  );

  await writeFile(
    filePath,
    content,
    {
      encoding: "utf8",
      mode: 0o600,
    },
  );
}

export async function removePath(
  target: string,
): Promise<void> {
  await rm(target, {
    recursive: true,
    force: false,
  });
}
