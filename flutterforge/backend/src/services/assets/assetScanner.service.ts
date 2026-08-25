import fs from "node:fs/promises";

import { AppError } from "../../utils/errors";

export interface ScanResult {
  safe: boolean;
  mimeType: string;
  reason?: string;
}

export class AssetScannerService {
  private readonly signatures: Array<{
    mimeType: string;
    bytes: number[];
  }> = [
    {
      mimeType: "image/png",
      bytes: [0x89, 0x50, 0x4e, 0x47],
    },
    {
      mimeType: "image/jpeg",
      bytes: [0xff, 0xd8, 0xff],
    },
    {
      mimeType: "image/gif",
      bytes: [0x47, 0x49, 0x46, 0x38],
    },
    {
      mimeType: "image/webp",
      bytes: [0x52, 0x49, 0x46, 0x46],
    },
  ];

  async scan(
    filePath: string,
    declaredMimeType?: string,
  ): Promise<ScanResult> {
    const buffer = await fs.readFile(filePath);

    if (buffer.length === 0) {
      throw new AppError(
        "Empty asset is not allowed",
        400,
        "EMPTY_ASSET",
      );
    }

    if (declaredMimeType === "image/svg+xml") {
      const content = buffer.toString("utf8").toLowerCase();

      if (
        content.includes("<script") ||
        content.includes("javascript:") ||
        content.includes("onload=") ||
        content.includes("onerror=")
      ) {
        throw new AppError(
          "Unsafe SVG content detected",
          415,
          "UNSAFE_ASSET",
        );
      }

      return {
        safe: true,
        mimeType: "image/svg+xml",
      };
    }

    const detected = this.detectSignature(buffer);

    if (!detected) {
      throw new AppError(
        "Unsupported or invalid asset content",
        415,
        "INVALID_ASSET",
      );
    }

    if (
      declaredMimeType &&
      declaredMimeType !== detected
    ) {
      throw new AppError(
        "Asset MIME type does not match its content",
        415,
        "MIME_MISMATCH",
      );
    }

    return {
      safe: true,
      mimeType: detected,
    };
  }

  private detectSignature(buffer: Buffer): string | null {
    for (const signature of this.signatures) {
      const matches = signature.bytes.every(
        (byte, index) => buffer[index] === byte,
      );

      if (matches) {
        return signature.mimeType;
      }
    }

    return null;
  }
}
