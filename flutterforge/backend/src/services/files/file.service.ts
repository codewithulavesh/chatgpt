import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { secureProjectPath } from "../../utils/pathSecurity";
import { AppError } from "../../utils/errors";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export class FileService {
  async exists(projectRoot: string, relativePath: string): Promise<boolean> {
    const target = secureProjectPath(projectRoot, relativePath);
    try {
      await fs.access(target);
      return true;
    } catch {
      return false;
    }
  }

  async read(projectRoot: string, relativePath: string): Promise<string> {
    const target = secureProjectPath(projectRoot, relativePath);
    const stat = await fs.stat(target);

    if (!stat.isFile()) {
      throw new AppError("NOT_A_FILE", "Requested path is not a file", 400);
    }

    if (stat.size > MAX_FILE_SIZE) {
      throw new AppError("FILE_TOO_LARGE", "File exceeds the configured size limit", 413);
    }

    return fs.readFile(target, "utf8");
  }

  async write(projectRoot: string, relativePath: string, content: string): Promise<void> {
    if (Buffer.byteLength(content, "utf8") > MAX_FILE_SIZE) {
      throw new AppError("FILE_TOO_LARGE", "File exceeds the configured size limit", 413);
    }

    const target = secureProjectPath(projectRoot, relativePath);
    await fs.mkdir(path.dirname(target), { recursive: true });

    const temp = `${target}.${randomUUID()}.tmp`;
    await fs.writeFile(temp, content, { encoding: "utf8", mode: 0o600 });
    await fs.rename(temp, target);
  }

  async delete(projectRoot: string, relativePath: string): Promise<void> {
    const target = secureProjectPath(projectRoot, relativePath);
    const stat = await fs.lstat(target);

    if (stat.isDirectory()) {
      throw new AppError("IS_DIRECTORY", "Refusing to delete a directory with file operation", 400);
    }

    await fs.unlink(target);
  }

  async createDirectory(projectRoot: string, relativePath: string): Promise<void> {
    const target = secureProjectPath(projectRoot, relativePath);
    await fs.mkdir(target, { recursive: true });
  }
}

export const fileService = new FileService();
