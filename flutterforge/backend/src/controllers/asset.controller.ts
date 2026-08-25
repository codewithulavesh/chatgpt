import type { Request, Response } from "express";
import { Readable } from "node:stream";

import { AssetService } from "../services/assets/asset.service";
import { AppError } from "../utils/errors";

export class AssetController {
  constructor(
    private readonly service: AssetService,
  ) {}

  async upload(
    req: Request,
    res: Response,
  ): Promise<void> {
    if (!req.file) {
      throw new AppError(
        "Asset file is required",
        400,
        "FILE_REQUIRED",
      );
    }

    const projectId = req.params.projectId;

    if (!projectId) {
      throw new AppError(
        "Project ID is required",
        400,
        "PROJECT_ID_REQUIRED",
      );
    }

    const stream = Readable.from(req.file.buffer);

    const asset = await this.service.upload(
      projectId,
      req.file.originalname,
      stream,
      req.file.mimetype,
    );

    res.status(201).json({
      success: true,
      data: asset,
    });
  }

  async list(
    req: Request,
    res: Response,
  ): Promise<void> {
    const assets = await this.service.list(
      req.params.projectId,
    );

    res.json({
      success: true,
      data: assets,
    });
  }

  async get(
    req: Request,
    res: Response,
  ): Promise<void> {
    const asset = await this.service.get(
      req.params.projectId,
      req.params.assetId,
    );

    res.json({
      success: true,
      data: asset,
    });
  }

  async delete(
    req: Request,
    res: Response,
  ): Promise<void> {
    await this.service.delete(
      req.params.projectId,
      req.params.assetId,
    );

    res.status(204).send();
  }
}
