import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

import type { Asset } from "../../types/asset";
import { AppError } from "../../utils/errors";
import { secureProjectPath } from "../../utils/pathSecurity";
import { AssetRepository } from "../../repositories/asset.repository";
import { UploadService } from "./upload.service";
import { AssetScannerService } from "./assetScanner.service";
import { MAX_ASSET_SIZE_BYTES, MAX_PROJECT_ASSETS } from "../../config/limits";

export class AssetService {
  constructor(
    private readonly repository: AssetRepository,
    private readonly uploadService: UploadService,
    private readonly scanner: AssetScannerService,
    private readonly projectsRoot: string,
  ) {}

  async upload(
    projectId: string,
    filename: string,
    stream: NodeJS.ReadableStream,
    declaredMimeType?: string,
  ): Promise<Asset> {
    const existing = await this.repository.list(projectId);

    if (existing.length >= MAX_PROJECT_ASSETS) {
      throw new AppError(
        "Project asset limit reached",
        409,
        "ASSET_LIMIT_REACHED",
      );
    }

    const upload = await this.uploadService.saveStream(
      stream as any,
      filename,
    );

    try {
      if (upload.size > MAX_ASSET_SIZE_BYTES) {
        throw new AppError(
          "Asset exceeds maximum allowed size",
          413,
          "ASSET_TOO_LARGE",
        );
      }

      const scan = await this.scanner.scan(
        upload.path,
        declaredMimeType,
      );

      const safeFilename = this.sanitizeFilename(filename);

      const relativePath = path.join(
        "assets",
        crypto.randomUUID(),
        safeFilename,
      );

      const destination = secureProjectPath(
        this.projectsRoot,
        projectId,
        relativePath,
      );

      await fs.mkdir(path.dirname(destination), {
        recursive: true,
      });

      await fs.rename(upload.path, destination);

      const asset: Asset = {
        id: crypto.randomUUID(),
        projectId,
        filename: safeFilename,
        path: relativePath,
        mimeType: scan.mimeType,
        size: upload.size,
        sha256: upload.sha256,
      };

      return await this.repository.create(asset);
    } catch (error) {
      await this.uploadService.removeTemporaryFile(upload.path);
      throw error;
    }
  }

  async get(
    projectId: string,
    assetId: string,
  ): Promise<Asset> {
    const asset = await this.repository.findById(
      projectId,
      assetId,
    );

    if (!asset) {
      throw new AppError(
        "Asset not found",
        404,
        "ASSET_NOT_FOUND",
      );
    }

    return asset;
  }

  async list(projectId: string): Promise<Asset[]> {
    return this.repository.list(projectId);
  }

  async delete(
    projectId: string,
    assetId: string,
  ): Promise<void> {
    const asset = await this.get(projectId, assetId);

    const target = secureProjectPath(
      this.projectsRoot,
      projectId,
      asset.path,
    );

    await fs.unlink(target).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") {
        throw error;
      }
    });

    await this.repository.delete(
      projectId,
      assetId,
    );
  }

  private sanitizeFilename(filename: string): string {
    const base = path.basename(filename);

    const sanitized = base
      .replace(/[\x00-\x1f\x7f]/g, "")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/^\.+/, "")
      .slice(0, 255);

    if (!sanitized) {
      throw new AppError(
        "Invalid asset filename",
        400,
        "INVALID_FILENAME",
      );
    }

    return sanitized;
  }
}
