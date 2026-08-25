import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import type { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

import { AppError } from "../../utils/errors";
import { MAX_ASSET_SIZE_BYTES } from "../../config/limits";

export interface TemporaryUpload {
  path: string;
  size: number;
  sha256: string;
}

export class UploadService {
  async saveStream(
    stream: Readable,
    filename: string,
  ): Promise<TemporaryUpload> {
    if (!filename) {
      throw new AppError(
        "Filename is required",
        400,
        "INVALID_FILENAME",
      );
    }

    const extension = path.extname(filename).toLowerCase();

    const temporaryPath = path.join(
      os.tmpdir(),
      `flutterforge-${crypto.randomUUID()}${extension}`,
    );

    const hash = crypto.createHash("sha256");
    let size = 0;

    const output = await fs.open(temporaryPath, "w");

    try {
      for await (const chunk of stream) {
        const buffer = Buffer.isBuffer(chunk)
          ? chunk
          : Buffer.from(chunk);

        size += buffer.length;

        if (size > MAX_ASSET_SIZE_BYTES) {
          throw new AppError(
            "Asset exceeds maximum allowed size",
            413,
            "ASSET_TOO_LARGE",
          );
        }

        hash.update(buffer);
        await output.write(buffer);
      }
    } catch (error) {
      await fs.unlink(temporaryPath).catch(() => undefined);
      throw error;
    } finally {
      await output.close();
    }

    return {
      path: temporaryPath,
      size,
      sha256: hash.digest("hex"),
    };
  }

  async removeTemporaryFile(filePath: string): Promise<void> {
    await fs.unlink(filePath).catch(() => undefined);
  }
}
